const e=[{slug:"bloc",term:"BLoC",title:"What is BLoC in Flutter?",seoTitle:"What is BLoC in Flutter? State Management Explained",description:"BLoC (Business Logic Component) is a reactive state management pattern for Flutter that uses streams to separate business logic from UI. Learn how it works and when to use it.",category:"State Management",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"BLoC (Business Logic Component) is a reactive state management pattern for Flutter that separates business logic from presentation using streams. Events go in, states come out, and the UI never touches business logic directly — it reacts to state changes the way it reacts to any data source.",howItWorks:`BLoC converts a stream of **events** (user actions, lifecycle signals, data fetches) into a stream of **states** (the data the UI renders). The bloc itself is a pure function — the same events in the same order always produce the same states — which makes it trivially testable.

The data flow is strictly one-directional:

\`\`\`
Widget → Event → BLoC → State → Widget
\`\`\`

A widget dispatches an event when the user interacts with it. The bloc receives the event, runs the business logic (calling repositories, transforming data, enforcing rules), and emits a new state. The widget rebuilds with the new state via \`StreamBuilder\` or \`BlocBuilder\`.

Here is a minimal counter bloc:

\`\`\`dart
// Events
abstract class CounterEvent {}
class IncrementPressed extends CounterEvent {}
class DecrementPressed extends CounterEvent {}

// States
abstract class CounterState {}
class CounterInitial extends CounterState {
  final int count;
  CounterInitial(this.count);
}

// Bloc
class CounterBloc extends Bloc<CounterEvent, CounterState> {
  CounterBloc() : super(CounterInitial(0)) {
    on<IncrementPressed>((event, emit) {
      emit(CounterInitial((state as CounterInitial).count + 1));
    });
    on<DecrementPressed>((event, emit) {
      emit(CounterInitial((state as CounterInitial).count - 1));
    });
  }
}
\`\`\`

At iStoria (6M+ users, 60+ modules), every feature follows the same pattern: events define every user intent, states define every UI configuration, and the bloc mediates. The result is that a new engineer can read any feature's event/state classes and understand its full behaviour without touching the UI layer.`,whenToUse:`**Choose BLoC when:**

- Your app has complex state flows with multiple interacting data sources (API, local database, sync engine).
- You need strict testability — every state transition is a testable unit, and no business logic lives in widgets.
- A team of engineers works on the same codebase — BLoC's enforced structure prevents the "every screen does it differently" problem.
- You want traceability — \`bloc_concurrency\` and \`hybrid_bloc\` logging let you replay any state transition.

**Skip BLoC when:**

- The app is small (a few screens, no complex state) — the boilerplate isn't worth it; use Cubit or Riverpod instead.
- Your team has no state management experience — BLoC's learning curve is steeper than Cubit or Riverpod, and misusing it (e.g. putting business logic in event transformers) creates more problems than it solves.`,pros:["Strict separation of business logic from UI — no logic leaks into widgets","Every state transition is unit-testable without a widget tree","Excellent tooling — the bloc library provides devtools, concurrency control, and replay","Scales to large teams — every feature follows the same predictable pattern","Events create an audit log of user intent — you can trace exactly what happened"],cons:["Significant boilerplate — every feature needs separate event, state, and bloc classes","Steeper learning curve than Cubit or Riverpod","Overkill for simple screens — a counter or a toggle doesn't need an event class","Can lead to analysis paralysis on event design — teams overthink event granularity"],alternatives:["cubit","riverpod","getx"],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"What is the difference between BLoC and Cubit?",a:"Cubit is a simplified version of BLoC that replaces event classes with direct method calls. Instead of dispatching an `IncrementPressed` event, you call `increment()`. Cubit is better for simple state; BLoC is better when you need the event trail or complex event-to-state transformations."},{q:"Is BLoC still recommended in 2026?",a:"Yes. BLoC remains the most battle-tested state management pattern for large Flutter apps. It is the default at companies like iStoria (6M+ users) and is actively maintained with the flutter_bloc package. For new apps, Cubit (BLoC without events) is often a better starting point, migrating to full BLoC when event granularity is needed."},{q:"Does BLoC work with offline-first apps?",a:"Yes — BLoC pairs naturally with offline-first architectures. The bloc receives events from the UI, calls repository methods (which read from the local database first), and emits state. Whether the data came from the local Drift database or a PowerSync sync round-trip is transparent to the bloc."}]},{slug:"cubit",term:"Cubit",title:"What is Cubit in Flutter?",seoTitle:"What is Cubit? Flutter State Management Simplified",description:"Cubit is a lightweight variant of the BLoC pattern that replaces events with direct method calls. Simpler than BLoC, but the same testability and reactive model.",category:"State Management",difficulty:"Beginner",date:"2026-08-10",dateModified:"2026-08-10",definition:"Cubit is a streamlined state management class in Flutter from the flutter_bloc library. It simplifies the BLoC pattern by replacing event classes with simple methods, making it easier to learn while preserving the same reactive state model and testability.",howItWorks:`A Cubit exposes methods instead of events. You call a method, it runs some logic, and it emits a new state. The UI listens to the Cubit and rebuilds when the state changes.

\`\`\`
Widget → Method call → Cubit → State → Widget
\`\`\`

Compare the same counter, this time as a Cubit instead of a BLoC:

\`\`\`dart
class CounterCubit extends Cubit<int> {
  CounterCubit() : super(0);

  void increment() => emit(state + 1);
  void decrement() => emit(state - 1);
}
\`\`\`

No event classes. No event-to-state mapping. Just methods that emit state. The UI uses the same \`BlocBuilder<CubitCubit, int>\` it would use with a full BLoC.

At iStoria, we use Cubit for features where the state logic is simple (settings, theme, simple CRUD screens) and full BLoC for features with complex event interactions (the learning flow, subscription paywall, leaderboard). The two coexist cleanly because Cubit extends BlocBase — the same base class — so the testing and tooling story is identical.`,whenToUse:`**Choose Cubit when:**

- The state logic is straightforward — a few methods, each doing one thing.
- You want BLoC's testability without the event-class boilerplate.
- You're prototyping and don't yet know which events you need — start with Cubit, migrate to BLoC if event tracing becomes necessary.

**Choose full BLoC instead when:**

- You need an audit trail of user intents (events) for debugging or analytics.
- Multiple events should trigger shared logic via event transformers.
- The same event can produce different states depending on the current state and async results.`,pros:["Much less boilerplate than BLoC — no event classes needed","Same testability — every emit is a testable state transition","Same tooling — flutter_bloc devtools work identically","Easy migration path — a Cubit can become a BLoC when event granularity is needed","Gentler learning curve, making it ideal for teams new to reactive state management"],cons:["No event trail — you lose the audit log of what the user did that BLoC events provide","Method calls are less explicit than events — harder to trace in complex flows","Not ideal for complex event-to-state transformations (event transformers, concurrent handling)"],alternatives:["bloc","riverpod","getx"],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"Should I start with Cubit or BLoC?",a:"Start with Cubit. It covers 80% of state management needs with far less boilerplate. Migrate specific features to full BLoC when you need event tracing, event transformers, or complex concurrency control. At iStoria, roughly half our Cubits are Cubits, not full BLoCs."},{q:"Can I mix Cubit and BLoC in the same app?",a:"Yes — they share the same BlocBase interface, so BlocProvider, BlocBuilder, and BlocListener work identically with both. Most production apps mix them: Cubit for simple screens, BLoC for complex flows."}]},{slug:"riverpod",term:"Riverpod",title:"What is Riverpod in Flutter?",seoTitle:"What is Riverpod? Flutter State Management Guide",description:"Riverpod is a reactive caching and state management framework for Flutter that improves on Provider with compile-time safety, no BuildContext dependency, and auto-dispose.",category:"State Management",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"Riverpod is a reactive state management framework for Flutter that resolves the limitations of the Provider package. It provides compile-time safety, eliminates BuildContext dependency for dependency injection, and handles caching and disposal automatically through providers.",howItWorks:`Riverpod revolves around **providers** — declarative descriptions of a piece of state. A provider can be as simple as a value or as complex as an async stream with caching and invalidation.

\`\`\`dart
// A simple provider
final counterProvider = StateProvider<int>((ref) => 0);

// An async provider with caching
final userProfileProvider = FutureProvider.family<User, String>((ref, userId) async {
  final repo = ref.watch(userRepositoryProvider);
  return repo.fetchUser(userId);
});
\`\`\`

The UI consumes providers with \`ref.watch\` (rebuilds when the state changes) or \`ref.read\` (reads once without rebuilding):

\`\`\`dart
class UserProfileWidget extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(userProfileProvider('123'));
    return user.when(
      data: (u) => Text(u.name),
      loading: () => CircularProgressIndicator(),
      error: (e, s) => Text('Error: $e'),
    );
  }
}
\`\`\`

Riverpod's key differentiators:

- **No BuildContext needed** — providers are resolved through a \`Ref\`, not \`context\`. This means you can access providers in tests, in background isolates, and in non-widget code.
- **Compile-time safety** — the compiler catches circular dependencies, missing providers, and type mismatches.
- **Auto-dispose** — providers marked with \`autoDispose\` clean up their resources when no widget is watching them, preventing memory leaks.
- **Family** — parameterized providers let you create one per input (e.g. one \`userProfileProvider\` per user ID).`,whenToUse:`**Choose Riverpod when:**

- You want compile-time safety — the compiler catches provider wiring errors before runtime.
- You need to access state outside the widget tree (services, background tasks, tests).
- Your app benefits from automatic caching and disposal of state.
- You like the Provider model but hit its limitations (context-dependent lookups, runtime exceptions for missing providers).

**Choose BLoC/Cubit instead when:**

- You need an explicit event/state audit trail.
- Your team is already fluent in the BLoC pattern.
- You prefer strict event-driven architecture over reactive providers.`,pros:["Compile-time safety — circular dependencies and missing providers are caught by the analyzer","No BuildContext dependency — providers are accessible anywhere, including tests and services","Automatic caching and disposal — autoDispose providers prevent memory leaks","Rich provider types — FutureProvider, StreamProvider, StateNotifierProvider, NotifierProvider","Excellent testing story — override any provider in tests without mocking frameworks"],cons:["Different mental model from Provider/BLoC — requires learning Ref, provider types, and scoping","Code generation (riverpod_generator) is recommended for larger apps, adding a build step","Less battle-tested at 6M+ user scale than BLoC (though it is used in production by many large apps)","ConsumerWidget / ConsumerStatefulWidget replace standard widgets, creating a parallel widget hierarchy"],alternatives:["bloc","getx"],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:[],faqs:[{q:"Is Riverpod better than BLoC?",a:"Neither is objectively better. Riverpod excels at compile-time safety, caching, and provider composition. BLoC excels at strict event-driven architecture with an audit trail. At iStoria (6M+ users), we use BLoC/Cubit because the event/state pattern scales predictably across 60+ modules with a team of engineers. Many teams successfully use Riverpod at similar scale."},{q:"Does Riverpod need code generation?",a:"No — you can use Riverpod without code generation using the classic provider syntax. However, the riverpod_generator package provides @riverpod-annotated providers that are more concise and support better analyzer tooling. For apps with more than 20 providers, the generated approach is recommended."}]},{slug:"getx",term:"GetX",title:"What is GetX in Flutter?",seoTitle:"What is GetX? Flutter Framework Overview",description:"GetX is an all-in-one Flutter framework providing state management, dependency injection, route management, and utilities. Popular for rapid prototyping, controversial for production.",category:"State Management",difficulty:"Beginner",date:"2026-08-10",dateModified:"2026-08-10",definition:"GetX is a multi-purpose Flutter framework that combines state management, dependency injection, navigation, internationalization, and utility functions in a single package. It is popular for its simplicity and rapid development speed, but controversial in the Flutter community for its anti-pattern practices and tight coupling.",howItWorks:"GetX provides three main pillars: state management, dependency injection, and route management — all in one package.\n\n**State management** uses reactive \".obs\" variables and `GetBuilder`/`Obx` widgets:\n\n```dart\nclass Controller extends GetxController {\n  final count = 0.obs;\n\n  void increment() => count.value++;\n}\n\n// In the widget:\nObx(() => Text('${controller.count.value}'))\n```\n\n**Dependency injection** uses `Get.put()` and `Get.find()`:\n\n```dart\nGet.put(MyController());\nfinal controller = Get.find<MyController>();\n```\n\n**Navigation** uses `Get.to()`, `Get.back()` without BuildContext:\n\n```dart\nGet.to(OtherPage());\nGet.back();\n```\n\nThe appeal is obvious: one dependency, no BuildContext needed, minimal boilerplate. The cost is that GetX replaces Flutter's standard APIs with its own versions — navigation, theming, internationalization — creating a framework-within-a-framework.",whenToUse:`**Choose GetX when:**

- You are building a prototype or MVP where speed-to-market matters more than architecture.
- Your team is new to Flutter and wants the simplest possible setup.
- You need navigation and DI without configuring go_router and get_it separately.

**Avoid GetX when:**

- You are building a production app that a team will maintain for years.
- You need to integrate with standard Flutter APIs (GetX's navigation replaces Flutter's, making testing and deep linking harder).
- You care about community code quality — GetX is banned by many companies for its controversial practices, anti-patterns, and the maintainer's history of breaking changes.

At iStoria, we deliberately chose BLoC over GetX because GetX's global state and context-free APIs make large codebases harder to reason about, not easier.`,pros:["Extremely fast to set up — one package covers state, DI, routing, and more","No BuildContext required for navigation or state access","Excellent for prototyping and small apps","Very gentle learning curve for Flutter beginners"],cons:["Anti-pattern practices — global singletons, hidden state, context-free access that bypasses Flutter's tree","Tight coupling — using GetX for state locks you into GetX for navigation and DI","Controversial in the community — many companies ban it; the Flutter team does not recommend it","Breaking changes between major versions have historically been disruptive","Replaces standard Flutter APIs, making it harder to onboard engineers who know Flutter but not GetX"],alternatives:["bloc","riverpod"],relatedArticles:[],relatedCaseStudies:[],faqs:[{q:"Why is GetX controversial?",a:"GetX uses global singletons and replaces standard Flutter APIs (navigation, theming, localization) with its own. This creates tight coupling and hidden dependencies that are harder to test and maintain at scale. The Flutter team has not recommended it, and many production teams ban it."},{q:"Is GetX suitable for production apps?",a:"It depends. GetX works for small-to-medium apps where speed of development matters. For large production apps with long lifespans and multiple engineers, BLoC, Riverpod, or Cubit are better choices because they enforce cleaner separation of concerns and integrate with standard Flutter APIs."}]},{slug:"clean-architecture",term:"Clean Architecture",title:"What is Clean Architecture in Flutter?",seoTitle:"What is Clean Architecture in Flutter? Complete Guide",description:"Clean Architecture for Flutter separates an app into layers — presentation, domain, and data — so business logic is independent of frameworks, databases, and UI. Learn the pattern and its benefits.",category:"Architecture",difficulty:"Advanced",date:"2026-08-10",dateModified:"2026-08-10",definition:"Clean Architecture in Flutter organizes an app into concentric layers — presentation (UI + state), domain (business logic), and data (APIs, databases, caches) — with dependencies always pointing inward. The domain layer knows nothing about Flutter, databases, or network clients; it defines pure business rules that the outer layers implement.",howItWorks:`The dependency rule is the core: **dependencies point inward only**. The presentation layer depends on the domain layer; the data layer depends on the domain layer; the domain layer depends on nothing.

At iStoria (6M+ users, 60+ modules), every feature follows the same three-layer structure:

\`\`\`
lib/features/story/
  domain/
    entities/story.dart          — pure Dart class, no Flutter imports
    repositories/story_repo.dart — abstract interface
  data/
    datasources/story_remote.dart — API client
    datasources/story_local.dart  — Drift database
    repositories/story_repo_impl.dart — concrete implementation
  presentation/
    bloc/story_bloc.dart         — state management
    pages/story_page.dart        — widgets
    widgets/story_card.dart
\`\`\`

The repository contract lives in domain; its implementation lives in data:

\`\`\`dart
// domain/repositories/story_repo.dart
abstract class StoryRepository {
  Future<Either<Failure, List<Story>>> fetchStories();
}

// data/repositories/story_repo_impl.dart
class StoryRepositoryImpl implements StoryRepository {
  StoryRepositoryImpl(this._remote, this._local);
  final StoryRemoteDataSource _remote;
  final StoryLocalDataSource _local;

  @override
  Future<Either<Failure, List<Story>>> fetchStories() async {
    try {
      final stories = await _local.cachedStories();   // offline-first read
      unawaited(_remote.refreshInBackground());        // sync, never blocks UI
      return Right(stories);
    } on CacheException catch (e) {
      return Left(CacheFailure(e.message));
    }
  }
}
\`\`\`

The presentation layer never sees \`StoryRemoteDataSource\` or \`StoryLocalDataSource\` — it only knows the abstract \`StoryRepository\`. That means you can swap the backend, add caching, or switch from REST to GraphQL without touching the BLoC or the UI.`,whenToUse:`**Use Clean Architecture when:**

- Your app will live for years and be maintained by a team — the layering pays for itself in onboarding and refactoring safety.
- You have multiple data sources (API, local DB, cache, sync engine) that need to be swappable.
- You want business logic to be unit-testable without Flutter bindings.

**Skip it when:**

- The app is small (a few screens, one data source) — the layering overhead isn't worth it.
- Your team is new to Flutter — the abstraction layers add cognitive load that slows initial development.`,pros:["Business logic is framework-independent and unit-testable without widget tests","Data sources are swappable — swap REST for GraphQL or add offline-first without touching the UI","Consistent structure across features — every module looks the same, so onboarding is fast","Scales to large codebases — 60+ modules at iStoria, each independently navigable","Failures are values (Either<Failure, T>), not exceptions — error paths are explicit, not hidden"],cons:["Significant boilerplate — each feature needs entities, repository contracts, implementations, and mappers","Learning curve — teams new to the pattern may over-engineer early features","Indirection — tracing a bug requires jumping through 3-4 layers, which feels slow at first"],alternatives:["riverpod"],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"Is Clean Architecture overkill for Flutter?",a:"For small apps, yes. For production apps with a team and a multi-year lifespan, no — the layering pays for itself. At iStoria (6M+ users, 60+ modules), Clean Architecture is why four engineers can out-ship larger teams. The key is to apply it at the feature level, not globally — a simple settings screen doesn't need a full three-layer structure."},{q:"How does Clean Architecture work with offline-first?",a:"Cleanly: the domain layer defines the repository contract; the data layer implements it with offline-first reads (local database first, background sync). The presentation layer is unaware whether data came from the network or the cache — it just calls the repository and gets an Either<Failure, T>."}]},{slug:"offline-first",term:"Offline-First",title:"What is Offline-First in Flutter?",seoTitle:"What is Offline-First Flutter? Architecture Guide",description:"Offline-first is a mobile architecture where the app reads and writes against a local database by default, treating the network as a background sync concern — not a prerequisite for UI.",category:"Data & Connectivity",difficulty:"Advanced",date:"2026-08-10",dateModified:"2026-08-10",definition:"Offline-first is a mobile architecture pattern where the local database is the primary source of truth for the UI. Reads resolve instantly from the device, writes are persisted locally and replayed on reconnect, and the network's role is background reconciliation — not blocking the user interface.",howItWorks:`In an offline-first app, every read goes to the local database first. The UI never waits on a network round-trip for data it already has. A background sync engine reconciles the local database with the server.

\`\`\`
User opens app → reads from local DB (instant) → background sync updates DB
User writes → persisted locally (instant) → queued and replayed on reconnect
\`\`\`

The data flow at iStoria (6M+ users) uses **PowerSync** for streaming sync and **Drift** for the typed local SQLite database:

\`\`\`dart
class StoriesRepository {
  StoriesRepository(this._remote, this._local);
  final StoriesRemoteDataSource _remote;
  final StoriesLocalDataSource _local;  // reads from Drift

  Future<Either<Failure, List<Story>>> fetchStories() async {
    try {
      final stories = await _local.cachedStories();    // instant local read
      unawaited(_remote.refreshInBackground());         // sync, never blocks UI
      return Right(stories);
    } on CacheException catch (e) {
      return Left(CacheFailure(e.message));
    }
  }
}
\`\`\`

The key insight: the repository returns local data immediately and kicks off a background refresh it does NOT await. The UI gets instant data; PowerSync converges the local DB with the server asynchronously; the UI picks up changes reactively through Drift's stream.

Offline writes use a **queue** — a Dio interceptor backed by a local Hive box captures writes made while offline, returns an optimistic success so the UI keeps moving, and replays them automatically on reconnect:`,whenToUse:`**Use offline-first when:**

- Users are on unreliable or metered connections (mobile, travel, rural areas).
- The app's worst moment would be a spinner waiting for the user's own data.
- You need writes to survive going offline (completing a lesson on the subway).

**Don't use offline-first when:**

- The app is inherently real-time (a live dashboard, a trading app) where stale data is worse than no data.
- Your data set is too large to cache locally and too sparse to selectively sync.
- The sync/conflict-resolution logic would be more complex than the app itself.`,pros:["Instant reads — no spinner on the user's own data, ever","Writes survive network drops — no lost work, no retry UX","Bandwidth savings — the app doesn't re-fetch what it already has","Better UX on slow connections — the app feels fast regardless of network quality","Every feature built afterward inherits offline support for free"],cons:["Higher architecture complexity — local database, sync engine, conflict resolution, write queue","Conflict resolution is hard — what happens when two devices write to the same record?","Storage management — the local database grows, and old data must be pruned","Security — queued offline writes must strip auth tokens before persisting to disk"],alternatives:["local-first"],relatedArticles:["offline-first-vs-local-first"],relatedCaseStudies:["istoria","offline-first-sync"],faqs:[{q:"What is the difference between offline-first and local-first?",a:"Offline-first means the app works without a network — reads are cached, writes are queued. Local-first goes further: the local database IS the source of truth, and the server's role is to sync, not to serve. Every local-first app is offline-first, but not every offline-first app is local-first. See the offline-first vs local-first comparison for details."},{q:"What database should I use for offline-first Flutter?",a:"Drift (typed SQLite with code generation) is the most popular choice for structured data. For key-value storage, Hive or Isar. For sync, PowerSync (which syncs Drift tables with a Postgres backend) or Supabase Realtime. At iStoria, we use PowerSync + Drift."}]},{slug:"local-first",term:"Local-First",title:"What is Local-First Architecture?",seoTitle:"What is Local-First Software? Architecture Guide",description:"Local-first architecture makes the device's local database the authoritative source of truth. The server syncs in the background, but never blocks reads or writes.",category:"Data & Connectivity",difficulty:"Advanced",date:"2026-08-10",dateModified:"2026-12-08",definition:"Local-first architecture is a software design philosophy where the local device holds the authoritative copy of the user's data. All reads and writes go to the local database; the server exists to synchronize and back up, not to serve as the primary data source. This gives the app instant responsiveness, full offline capability, and user data ownership.",howItWorks:`Local-first goes beyond offline-first by redefining the source of truth:

- **Offline-first**: the server is the source of truth; the cache makes the app work without network.
- **Local-first**: the device is the source of truth; the server syncs and backs up.

The practical difference is in the read path. In an offline-first app, the cache is a performance optimization layered on top of network calls — the app tries the cache, falls back to the network, and updates the cache. In a local-first app, the app reads ONLY from the local database; the network's job is to keep that database in sync in the background.

\`\`\`
Local-first read path:
  Widget → Repository → Local DB (Drift) → instant data
  Background → PowerSync → reconciles local DB with server

Offline-first read path:
  Widget → Repository → try cache → if miss, fetch from network → update cache
\`\`\`

At iStoria, learner data is fully local-first: every read of user progress, chapters, streaks, and levels comes from the Drift database on the device. PowerSync streams changes between that database and the Postgres backend. The UI never awaits a network call to render user data. The story catalog itself is server-published content, so it stays offline-first (cached on the device, server-authoritative) — we pick the model per data type.`,whenToUse:`**Choose local-first when:**

- You want the app to feel instant — every read resolves from the device, zero network latency.
- You need full offline capability with deterministic conflict resolution.
- You want every feature to inherit offline support automatically (because the read/write plumbing lives in the data layer, not per-screen).

**Choose traditional online-first when:**

- The data is too large to store locally (enterprise-scale datasets).
- Real-time collaboration requires server-side authority (Google Docs-style co-editing).
- The app is a thin client over a server that holds the canonical data.`,pros:["Instant reads — every read is local, zero network latency","Full offline capability — the app works identically with or without network","Better battery and bandwidth — the app doesn't re-fetch data it already has","Every feature inherits offline support for free — the pattern lives in the data layer","Conflict resolution is handled by the sync engine (e.g. PowerSync), not per-feature"],cons:["Higher complexity — sync engine, conflict resolution, schema migrations","Storage growth — the local database accumulates data and must be pruned","Security — queued offline writes must strip credentials before persisting","Server-side logic is harder — you can't run a server-side query; the server syncs, not serves"],alternatives:["offline-first"],relatedArticles:["offline-first-vs-local-first"],relatedCaseStudies:["offline-first-sync"],faqs:[{q:"What is the difference between local-first and offline-first?",a:"Local-first makes the device's database the source of truth — the server syncs but doesn't serve. Offline-first means the app works without network — the server is still the source of truth, but a cache lets the app function offline. Every local-first app is offline-first; not every offline-first app is local-first."}]},{slug:"dependency-injection",term:"Dependency Injection",title:"What is Dependency Injection in Flutter?",seoTitle:"What is Dependency Injection in Flutter? DI Guide",description:"Dependency injection in Flutter decouples object creation from usage. Learn how get_it, Provider, and injectable make your code testable, modular, and maintainable.",category:"Architecture",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"Dependency injection (DI) in Flutter is a design pattern where objects receive their dependencies from an external source rather than creating them internally. This decouples construction from usage, making code modular, testable, and maintainable — especially in large codebases with many services.",howItWorks:`Without DI, a class creates its own dependencies:

\`\`\`dart
// Tight coupling — hard to test, hard to swap
class UserService {
  final _api = ApiClient();  // created internally
  final _db = Database();     // created internally
}
\`\`\`

With DI, the class declares what it needs, and an external source provides it:

\`\`\`dart
// Loose coupling — easy to test, easy to swap
class UserService {
  UserService(this._api, this._db);
  final ApiClient _api;
  final Database _db;
}
\`\`\`

In Flutter, the most common DI approaches are:

1. **get_it** — a service locator. Register types at startup, resolve them anywhere:
\`\`\`dart
GetIt.instance.registerSingleton(ApiClient());
GetIt.instance.registerFactory<UserService>(() => UserService(
  GetIt.instance<ApiClient>(),
  GetIt.instance<Database>(),
));
final userService = GetIt.instance<UserService>();
\`\`\`

2. **injectable** — a code-generation layer on top of get_it that auto-wires dependencies via annotations.

3. **Provider** — uses the widget tree for DI via \`InheritedWidget\`.

At iStoria, we use **get_it + injectable** because it works outside the widget tree (critical for background tasks, isolates, and tests) and because injectable's generated wiring prevents manual registration errors at 60+ modules.`,whenToUse:`**Use DI when:**

- Your app has more than a few services (API clients, databases, analytics, feature flags).
- You need to swap implementations in tests (mock the API, use an in-memory database).
- Multiple features depend on the same shared services.

**Skip DI when:**

- The app is small enough that manual construction is simpler than a DI container.
- You don't write tests (DI's primary value is testability through swappable dependencies).`,pros:["Decouples construction from usage — swap implementations without touching consumers","Makes testing trivial — inject mock implementations in tests without monkey-patching","Centralized registration — all dependencies are visible in one place","Works outside the widget tree — critical for services, isolates, and background tasks (get_it)"],cons:["Added indirection — resolving a dependency requires a lookup, not a constructor call","Runtime errors — a missing registration crashes at first use, not at compile time (injectable mitigates this)","Learning curve — teams need to understand registration, scoping, and lifetimes"],alternatives:[],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"Should I use get_it or Provider for dependency injection?",a:"Use get_it (with injectable) for services that need to be accessible outside the widget tree — API clients, databases, analytics. Use Provider for things that are tied to the widget tree lifecycle — theme, locale, feature flags scoped to a screen. Many apps use both."}]},{slug:"trunk-based-development",term:"Trunk-Based Development",title:"What is Trunk-Based Development?",seoTitle:"What is Trunk-Based Development? Git Strategy",description:"Trunk-based development is a Git strategy where all developers merge to a single shared branch (master/main) frequently, keeping branches short-lived. It enables continuous integration and fast release cycles.",category:"CI/CD",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"Trunk-based development is a source control strategy where all developers commit frequently to a single shared branch (the trunk, usually master or main). Feature branches are short-lived (hours to a day or two) and merge back immediately, rather than living for weeks as in GitFlow.",howItWorks:`In trunk-based development, the \`master\` branch is always deployable. Engineers create short-lived branches, make small changes, and merge quickly:

\`\`\`
master:  ──●──●──●──●──●──●──●──●──●──●──
            \\ /    \\ /    \\ /
feature:    ●●      ●●      ●●
\`\`\`

Key practices:

1. **Short-lived branches** — a branch lives for hours or a day, not weeks. If a feature takes longer, it ships dark behind a feature flag.
2. **Small commits** — merge one logical change at a time, not a month of work.
3. **Branch protection** — \`master\` rejects direct pushes; every merge goes through CI gates.
4. **Feature flags** — incomplete work merges dark behind a flag and ramps when ready.

At iStoria, trunk-based development is what let us cut the release cycle from four weeks to one. Engineers merge multiple times per day into a protected \`master\`, and a suite of 14 GitHub Actions workflows keeps the trunk green:
- \`master\` rejects direct pushes (even from the lead).
- Every PR runs Dart analysis as a merge gate.
- Bots auto-rebase open PRs after each merge, so conflicts never sit unnoticed.`,whenToUse:`**Use trunk-based development when:**

- You want to ship frequently (weekly or faster).
- You have CI/CD gates that catch issues quickly.
- Your team values fast feedback over long-running "complete" branches.

**Use GitFlow instead when:**

- You ship infrequently (monthly or slower) and need release branches.
- You have multiple supported versions in production.
- Your team isn't ready for feature flags.`,pros:["Faster feedback — small merges surface integration issues immediately","Always-deployable trunk — master is always shippable","Fewer merge conflicts — branches are short-lived, so they don't drift","Enables continuous deployment — pair with feature flags for decouple-deploy-from-release","Forces small, reviewable changes — a 2,000-line PR is a code smell"],cons:["Requires discipline — engineers must merge small and often","Needs CI/CD — without automated quality gates, the trunk breaks","Feature flags are mandatory — you can't hold a merge because the feature isn't ready","Not suited for multi-version support — use GitFlow if you maintain old release branches"],alternatives:[],relatedArticles:["github-actions-branch-protection-guardrails","automate-pull-request-hygiene","auto-rebase-and-detect-merge-conflicts"],relatedCaseStudies:["release-engineering"],faqs:[{q:"What is the difference between trunk-based development and GitFlow?",a:"Trunk-based development merges everything to one branch frequently with short-lived feature branches. GitFlow uses long-lived feature branches and dedicated release branches. Trunk-based enables faster releases (days/weeks); GitFlow suits slower, multi-version release cycles (months)."},{q:"How do feature flags work with trunk-based development?",a:"Feature flags let you merge unfinished code dark — the code is in master but gated behind a flag that defaults to off. When the feature is ready, you enable the flag remotely (via GrowthBook, Firebase Remote Config, etc.) without a new release. This decouples deploy from release."}]},{slug:"feature-flags",term:"Feature Flags",title:"What are Feature Flags in Flutter?",seoTitle:"What are Feature Flags? Flutter Remote Config Guide",description:"Feature flags let you toggle functionality on or off remotely without a new app release. Learn how to decouple deploy from release in Flutter with GrowthBook, Firebase, and more.",category:"CI/CD",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"Feature flags (also called feature toggles) are a software development technique that lets you enable or disable functionality at runtime without deploying new code. In Flutter, they decouple deploy from release — you ship code dark behind a flag, then remotely enable it when ready.",howItWorks:`A feature flag is a remote-controlled boolean (or string, or JSON) that your app checks at runtime:

\`\`\`dart
if (featureFlags.isEnabled('new_checkout_flow')) {
  return NewCheckoutPage();
} else {
  return OldCheckoutPage();
}
\`\`\`

The flag values are fetched from a remote service (GrowthBook, Firebase Remote Config, LaunchDarkly) and cached locally so the app works offline. Changing a flag on the server changes the app's behaviour for all users — or for a targeted segment — without an app store release.

At iStoria, we use **GrowthBook** for feature flags and A/B testing. Feature flags enable:

1. **Dark launches** — ship code to production behind a flag that defaults to off. Ramp when ready.
2. **Percentage rollouts** — enable for 5% of users, watch crash rates, then ramp to 100%.
3. **Instant kill switch** — a misbehaving feature is one flag flip from off, no hotfix release needed.
4. **A/B testing** — run two variants and measure which drives better conversion.

Combined with trunk-based development, feature flags let you merge continuously to master and *choose* when learners see something — instead of the app store review being the release event.`,whenToUse:`**Use feature flags when:**

- You practice trunk-based development and need to merge incomplete work dark.
- You want to ramp features gradually (5% → 50% → 100%) to catch issues early.
- You need an instant kill switch for production issues.
- You run A/B tests on UI flows, pricing, or onboarding.

**Skip them when:**

- The feature is small enough to ship fully complete in one PR.
- Your team isn't ready for the operational overhead of managing flag lifecycle (flags must eventually be removed).`,pros:["Decouples deploy from release — ship code dark, enable when ready","Gradual rollouts — ramp from 5% to 100% with confidence","Instant kill switch — disable a broken feature without an app store release","A/B testing built-in — test variants against conversion metrics","Enables trunk-based development — the key that makes continuous integration safe"],cons:["Flag debt — flags accumulate and must be cleaned up after a feature is fully rolled out","Testing complexity — you must test every combination of flag states","Remote dependency — if the flag service is down, the app falls back to cached defaults","Added indirection — understanding code paths requires knowing flag states"],alternatives:[],relatedArticles:["github-actions-branch-protection-guardrails"],relatedCaseStudies:["release-engineering"],faqs:[{q:"What is the difference between feature flags and A/B testing?",a:"Feature flags control which code runs (on/off or variant). A/B testing is one use of feature flags — it assigns users to variants and measures outcomes. Every A/B test uses feature flags; not every feature flag is an A/B test. See our feature flags vs A/B testing comparison."},{q:"Which feature flag service should I use for Flutter?",a:"GrowthBook (open-source, self-hostable) and Firebase Remote Config (free, managed by Google) are the most popular. LaunchDarkly is the enterprise option. At iStoria, GrowthBook gives us both flags and A/B testing in one SDK."}]},{slug:"powersync",term:"PowerSync",title:"What is PowerSync in Flutter?",seoTitle:"What is PowerSync? Flutter Offline Sync Guide",description:"PowerSync is a sync engine that keeps a local SQLite database in sync with a Postgres backend, enabling offline-first Flutter apps with automatic conflict resolution.",category:"Data & Connectivity",difficulty:"Advanced",date:"2026-08-10",dateModified:"2026-08-10",definition:"PowerSync is a sync engine that synchronizes a local SQLite database (via Drift or sqflite) with a Postgres backend in real time. It enables local-first Flutter apps where the UI reads and writes against the local database while PowerSync handles background synchronization, conflict resolution, and schema migrations.",howItWorks:`PowerSync sits between the Postgres backend and the local SQLite database on the device:

\`\`\`
Postgres → PowerSync Service → Sync Engine → Local SQLite (Drift) → UI
\`\`\`

The key concepts:

1. **Sync rules** — server-side JSON config that defines which rows sync to which clients (selective per-user replication).
2. **Views** — PowerSync exposes its tables as views, so schema changes ship as versioned migrations that drop and recreate views rather than altering tables.
3. **Conflict resolution** — last-write-wins by default, with custom resolution hooks for complex cases.
4. **Local writes** — writes go to the local database first, then PowerSync queues and uploads them to Postgres.

At iStoria (6M+ users), PowerSync + Drift is the foundation of our offline-first architecture:

\`\`\`dart
// PowerSync schema — mirrors the Postgres tables as local views
class Schema extends SchemaObject {
  @override
  List<Table> get tables => [
    Table('stories', [
      Column.text('id'),
      Column.text('title'),
      Column.integer('position'),
      Column.boolean('is_completed'),
    ]),
  ];
}
\`\`\`

The UI reads from these tables via Drift's reactive streams — when PowerSync updates a row in the background, Drift emits a new stream event and the UI rebuilds automatically.`,whenToUse:`**Use PowerSync when:**

- You have a Postgres backend and want offline-first sync with conflict resolution.
- You need selective per-user sync (not every user sees every row).
- You want real-time updates without building a custom WebSocket/sync layer.

**Don't use PowerSync when:**

- Your backend is not Postgres.
- You need full-text search or complex server-side queries (PowerSync syncs data, not queries).
- Your data set per user is too large for a local SQLite database.`,pros:["Automatic sync between Postgres and local SQLite — no custom sync layer","Selective per-user sync via sync rules — only relevant data hits the device","Conflict resolution built-in — last-write-wins by default, custom hooks available","Reactive — Drift streams pick up PowerSync changes automatically","Scales to millions of users (iStoria: 6M+ learners)"],cons:["Postgres-only backend required","Self-hosting the PowerSync Service adds infrastructure","Schema migrations are view-based — different from standard Drift migrations","Local database size grows with synced data — needs pruning strategy"],alternatives:[],relatedArticles:["offline-first-vs-local-first"],relatedCaseStudies:["istoria","offline-first-sync"],faqs:[{q:"Is PowerSync free?",a:"PowerSync offers a free tier (up to 5,000 monthly active users) and paid plans for larger scale. It is open-source and self-hostable via the PowerSync Service, which runs alongside your Postgres database."},{q:"How does PowerSync handle conflicts?",a:"By default, PowerSync uses last-write-wins based on a timestamp column. For complex cases, you can define custom conflict resolution hooks on the server side that run during the sync process. At iStoria, the default works for 95% of our data; the other 5% uses server-side hooks."}]},{slug:"drift",term:"Drift",title:"What is Drift in Flutter?",seoTitle:"What is Drift? Flutter SQLite ORM Guide",description:"Drift is a reactive SQLite ORM for Flutter with type-safe queries, code generation, and stream-based reactive queries. Learn how it powers offline-first apps.",category:"Data & Connectivity",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"Drift is a reactive, type-safe SQLite ORM for Flutter and Dart. It uses code generation to create typed table definitions and query APIs, with built-in support for reactive streams that automatically rebuild the UI when database rows change.",howItWorks:`Drift generates Dart classes from your schema definitions:

\`\`\`dart
// Define tables
class Stories extends Table {
  TextColumn get id => text()();
  TextColumn get title => text()();
  IntColumn get position => integer()();
  BoolColumn get isCompleted => boolean().withDefault(const Constant(false));

  @override
  Set<Column> get primaryKey => {id};
}

// Define the database
@DriftDatabase(tables: [Stories])
class AppDatabase extends _$AppDatabase {
  AppDatabase() : super(_openConnection());

  // Reactive query — returns a Stream that rebuilds when data changes
  Stream<List<Story>> watchStories() {
    return (select(stories)..orderBy([(t) => OrderingTerm(expression: t.position)])).watch();
  }
}
\`\`\`

The \`watch()\` method is the killer feature: it returns a \`Stream<List<Story>>\` that emits a new list whenever any story row changes. The UI rebuilds automatically — no manual invalidation, no event bus, no setState.

At iStoria, Drift is the local data layer that PowerSync syncs against. Every read of user progress, chapters, streaks, and levels comes from Drift. When PowerSync updates a row in the background, Drift's stream emits a new value and the UI rebuilds.`,whenToUse:`**Use Drift when:**

- You need structured local storage with type-safe queries.
- You want reactive queries — the UI auto-updates when data changes.
- You're building an offline-first app and need a typed SQLite layer.

**Choose Hive or Isar instead when:**

- You need key-value storage, not relational queries.
- You want NoSQL flexibility without a schema.
- You want to avoid code generation.`,pros:["Type-safe queries — the compiler catches schema mismatches","Reactive streams — watch() auto-updates the UI when rows change","Code generation — schema changes produce updated types automatically","Migration support — versioned schema migrations with helpers","Pairs perfectly with PowerSync for offline-first sync"],cons:["Code generation step — adds build time and a .g.dart file per table","Learning curve — DAOs, companions, and custom queries have their own API","SQLite limitations — no full-text search on iOS without extra setup, limited JSON support"],alternatives:[],relatedArticles:["offline-first-vs-local-first"],relatedCaseStudies:["istoria","offline-first-sync"],faqs:[{q:"Is Drift better than sqflite?",a:"Drift builds on sqflite and adds type safety, reactive streams, code generation, and migration helpers. For any app with more than one table, Drift is the better choice — raw sqflite requires hand-written SQL strings and manual cache invalidation. See our Drift vs sqflite comparison."},{q:"Does Drift work with PowerSync?",a:"Yes — PowerSync exposes its synced tables as Drift-compatible views. You define your Drift schema to match the PowerSync sync rules, and PowerSync populates the tables. Drift's reactive streams then auto-update the UI as PowerSync syncs changes."}]},{slug:"build-flavors",term:"Build Flavors",title:"What are Build Flavors in Flutter?",seoTitle:"What are Flutter Build Flavors? Complete Setup Guide",description:"Build flavors in Flutter let you run multiple environments (dev, staging, production) from one codebase with different bundle IDs, icons, and configuration. Learn the full setup.",category:"Build & Release",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"Build flavors in Flutter allow you to create multiple variants of your app from a single codebase, each with its own bundle identifier, app name, icons, and configuration. Flavors let you run development, staging, and production environments side by side on the same device without conflicts.",howItWorks:`Flavors work by defining per-variant build configurations in both the native iOS (Xcode schemes) and Android (Gradle product flavors) layers, then selecting the right configuration from Dart.

**Android** (in \`android/app/build.gradle\`):

\`\`\`gradle
flavorDimensions "default"
productFlavors {
  dev {
    applicationIdSuffix ".dev"
    versionNameSuffix "-dev"
  }
  staging {
    applicationIdSuffix ".staging"
  }
  production {}
}
\`\`\`

**iOS** (Xcode schemes per flavor, with matching build configurations).

**Dart entry points** — one per flavor:

\`\`\`dart
// lib/main_dev.dart
void main() {
  runApp(MyApp(config: DevConfig()));
}

// lib/main_production.dart
void main() {
  runApp(MyApp(config: ProductionConfig()));
}
\`\`\`

Run with \`flutter run --flavor dev -t lib/main_dev.dart\`.

At iStoria, three flavors (dev, staging, production) let engineers test on real devices with the dev variant while QA tests the staging variant against the staging backend — all without uninstalling the production app.`,whenToUse:`**Use build flavors when:**

- You have multiple environments (dev, staging, production) with different backends or configuration.
- You need to run multiple variants on the same device simultaneously.
- You want different app names, icons, or bundle IDs per environment.

**Skip flavors when:**

- You only have one environment — a single build configuration is simpler.
- Your team is small and environment switching is done via environment variables or dart-define.`,pros:["Multiple environments from one codebase — no code duplication","Side-by-side installation — dev and production apps coexist on one device","Per-flavor configuration — different bundle IDs, icons, app names, and backends","Enables safe testing — QA can test against staging without affecting production"],cons:["Setup complexity — native configuration on both iOS and Android is non-trivial","CI/CD must build each flavor separately — three builds instead of one","Xcode scheme management is manual and error-prone","Every new developer needs to understand the flavor system before their first build"],alternatives:[],relatedArticles:["flutter-build-flavors-guide"],relatedCaseStudies:["release-engineering"],faqs:[{q:"What is the difference between build flavors and dart-define?",a:"Build flavors change the native build configuration (bundle ID, app name, icons). dart-define passes compile-time values to Dart code without changing the native build. Use flavors when you need different bundle IDs or native configuration; use dart-define when you only need to swap Dart-level values like API URLs."},{q:"How many flavors should I have?",a:"Three is standard: development (for local coding), staging (for QA against a staging backend), and production (the app store build). Some teams add a fourth (beta) for TestFlight distribution, but that usually overlaps with staging."}]},{slug:"crash-free-rate",term:"Crash-Free Rate",title:"What is a Good Crash-Free Rate?",seoTitle:"What is Crash-Free Rate? Mobile Quality Metric",description:"Crash-free rate is the percentage of sessions that complete without a crash. Learn what target to aim for (99.9%+), how to measure it, and how to maintain it at scale.",category:"Quality",difficulty:"Beginner",date:"2026-08-10",dateModified:"2026-08-10",definition:"Crash-free rate is the percentage of app sessions that end without a crash. It is the single most important mobile quality metric — it directly measures user experience. A rate of 99.9% means fewer than 1 in 1,000 sessions crash. Industry benchmark: 99.5%+ is acceptable; 99.9%+ is excellent.",howItWorks:`Crash monitoring tools (Sentry, Firebase Crashlytics, Bugsnag) instrument the app to capture unhandled exceptions and native crashes:

\`\`\`
Crash-free rate = (total sessions - crash sessions) / total sessions × 100
\`\`\`

A "session" starts when the app launches and ends when the user closes it or it crashes. A single user can have many sessions per day.

At iStoria (6M+ users, 350+ releases), we hold **99.9% crash-free** across every release. How:

1. **Sentry** captures every crash in real time — new regressions are triaged within hours, not store reviews.
2. **Failures as values** — every repository returns \`Either<Failure, T>\`, so error paths are explicit forks the UI renders, not unhandled exceptions that crash the app.
3. **Feature flags** — risky changes ship dark behind a flag. If the crash rate ticks up on a flagged feature, the flag is killed instantly without a hotfix.
4. **Release governance** — no merge to master without CI gates (static analysis, tests, build success). The branch protection rule rejects even the lead engineer's direct pushes.`,whenToUse:`Every production app should track crash-free rate. There is no "when not to" — it is a baseline quality metric.

**Target benchmarks:**

- **99.0%+** — minimum acceptable for any production app.
- **99.5%+** — good; most apps should aim for this.
- **99.9%+** — excellent; this is what 6M+ user apps like iStoria hold.
- **99.95%+** — exceptional; achievable with aggressive monitoring and rapid response.`,pros:["Single most actionable quality metric — directly measures user impact","Correlates with user retention — crashy apps lose users","Real-time monitoring catches regressions before store reviews","Benchmarkable across the industry — 99.9%+ is a recognized quality bar"],cons:["Only captures crashes, not ANRs or jank — a non-crashing app can still be slow","Can mask issues if sessions are short — a crash on launch inflates the rate","Platform differences — iOS crash reporting differs from Android (signal handling, tombstones)"],alternatives:[],relatedArticles:[],relatedCaseStudies:["istoria","release-engineering"],faqs:[{q:"What is a good crash-free rate?",a:"99.5%+ is good, 99.9%+ is excellent. At iStoria (6M+ users), we hold 99.9% — fewer than 1 in 1,000 sessions crash. Anything below 99% is a red flag that needs immediate attention."},{q:"Should I use Sentry or Firebase Crashlytics?",a:"Both are excellent. Sentry has superior Dart stack traces and is better for Flutter. Firebase Crashlytics is better integrated with the Firebase ecosystem. At iStoria, we use Sentry. See our Sentry vs Firebase Crashlytics comparison."}]},{slug:"modular-architecture",term:"Modular Architecture",title:"What is Modular Architecture in Flutter?",seoTitle:"What is Modular Flutter Architecture? Feature Modules",description:"Modular architecture in Flutter splits the app into independent feature modules, each owning its own UI, logic, and data. Scales to 60+ modules at 6M-user scale.",category:"Architecture",difficulty:"Advanced",date:"2026-08-10",dateModified:"2026-08-10",definition:"Modular architecture in Flutter organizes the codebase into self-contained feature modules, each responsible for one domain of functionality. Every module owns its UI (pages, widgets), state management (BLoC/Cubit), domain logic (entities, repository contracts), and data layer (APIs, databases). Modules communicate through well-defined interfaces, never reaching into each other's internals.",howItWorks:`The codebase is split by feature, not by layer. Each feature folder is a vertical slice:

\`\`\`
lib/
  features/
    auth/           — login, signup, password reset
    story/          — story browsing, reading, completion
    streak/         — daily streak tracking
    leaderboard/    — rankings, social sharing
    subscription/   — paywall, RevenueCat, trials
  core/             — shared utilities, theme, networking
  shared/           — cross-feature widgets, mixins
\`\`\`

Each feature module follows the same internal structure:

\`\`\`dart
features/story/
  domain/           — entities, repository contracts
  data/             — datasources, repository implementations
  presentation/     — bloc, pages, widgets
  story.dart        — public API (barrel file, exports only what other modules need)
\`\`\`

At iStoria, 60+ feature modules and 140+ routes are organized this way. A new engineer opens any feature folder and knows exactly where everything lives — the structure is the same in every module.

The critical discipline: **modules export only through their barrel file** (\`story.dart\`). Other modules import from \`features/story/story.dart\`, never from \`features/story/presentation/bloc/story_bloc.dart\`. This prevents coupling — a module's internal refactor never breaks another module.`,whenToUse:`**Use modular architecture when:**

- Your app has 10+ distinct features.
- A team of engineers works on the same codebase — modules give each engineer a clear ownership boundary.
- You want to enforce consistency — every module follows the same structure, so onboarding is fast.

**Skip it when:**

- The app is small (under 10 screens) — a simple layered structure is simpler.
- You're the only developer — the discipline of module boundaries is less valuable solo.`,pros:["Clear ownership — each engineer owns feature modules end to end","Consistency — every module follows the same structure, so onboarding is fast","Parallel development — engineers work on different modules without conflicts","Selective compilation — unused modules can be excluded (potential for dynamic features)","Scales to 60+ modules without entropy — iStoria proves it at 6M+ users"],cons:["Upfront discipline — module boundaries must be defined and enforced from the start","More files and indirection — a simple feature still gets domain/data/presentation layers","Shared code tension — deciding what lives in core/ vs per-module is a judgment call"],alternatives:[],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"What is the difference between modular architecture and Clean Architecture?",a:"Clean Architecture defines the layering within a feature (domain → data → presentation). Modular architecture defines the feature boundaries themselves. They are complementary: each module in a modular architecture follows Clean Architecture internally. At iStoria, every one of our 60+ modules is internally Clean-Architected."}]},{slug:"reactive-programming",term:"Reactive Programming",title:"What is Reactive Programming in Flutter?",seoTitle:"What is Reactive Programming? Flutter Streams Guide",description:"Reactive programming in Flutter uses streams and observables to propagate change automatically. Learn how RxDart, BLoC, and StreamBuilder power reactive UIs.",category:"Architecture",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"Reactive programming is a programming paradigm oriented around data streams and the propagation of change. In Flutter, it means the UI automatically updates when the underlying data changes — through streams, observables, or reactive state — without manual invalidation or setState calls.",howItWorks:`In imperative programming, you call \`setState()\` to tell the UI to rebuild. In reactive programming, the UI subscribes to a stream of data and rebuilds automatically whenever a new value arrives:

\`\`\`dart
// Imperative — manual rebuild
String _count = '0';
void _update() {
  setState(() { _count = '\${repository.getCount()}'; });
}

// Reactive — automatic rebuild
StreamBuilder<int>(
  stream: repository.watchCount(),  // emits new values automatically
  builder: (context, snapshot) {
    return Text('\${snapshot.data ?? 0}');
  },
)
\`\`\`

Flutter's reactive primitives:

1. **Stream** — a pipe of asynchronous events. Dart's core async primitive.
2. **StreamController** — the write end of a stream; you add events and listeners receive them.
3. **StreamBuilder** — a widget that rebuilds when the stream emits.
4. **RxDart** — extends Dart streams with operators (debounce, throttle, combineLatest, switchMap).

BLoC/Cubit is built on this model: events go in (stream), states come out (stream), the UI listens via BlocBuilder.

At iStoria, the entire data layer is reactive: Drift's \`watch()\` queries emit when rows change, PowerSync updates those rows in the background, and the UI rebuilds through the stream — no manual invalidation anywhere.`,whenToUse:`**Use reactive programming when:**

- Data changes over time and the UI should reflect those changes automatically.
- You're building a real-time or sync-heavy app (chat, live data, offline-first).
- You want to eliminate manual setState management and reduce UI bugs.

**Skip it when:**

- The UI is static — a settings page with no dynamic data doesn't need streams.
- The team is new to async programming — streams have a learning curve and debugging stream chains is harder than imperative code.`,pros:["Automatic UI updates — no manual setState, no forgotten invalidation","Compositional — operators like debounce, throttle, and combineLatest compose cleanly","Natural fit for async data — network responses, database changes, timer events all flow through streams","Powers BLoC, Cubit, and Riverpod — the entire state management ecosystem is reactive"],cons:["Learning curve — stream operators, hot vs cold streams, and backpressure are non-trivial","Debugging is harder — tracing a value through a chain of operators is more complex than stepping through imperative code","Memory management — stream subscriptions must be cancelled to avoid leaks"],alternatives:[],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"Do I need RxDart for reactive programming in Flutter?",a:"No — Dart has built-in streams and StreamBuilder. RxDart adds operators (debounce, throttle, combineLatest, switchMap) that make complex stream compositions easier. For simple reactive flows, plain Dart streams suffice. For complex pipelines (e.g. a search-as-you-type with debounce + cancellation), RxDart is worth it."}]},{slug:"repository-pattern",term:"Repository Pattern",title:"What is the Repository Pattern in Flutter?",seoTitle:"What is the Repository Pattern? Flutter Data Layer Guide",description:"The repository pattern abstracts data sources behind a single interface, so the app doesn't know or care where data comes from. Learn how to implement it in Flutter.",category:"Architecture",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"The repository pattern is a structural design pattern that abstracts data access behind a uniform interface. Instead of the UI or business logic calling APIs, databases, or caches directly, they call a repository — which decides where data comes from, handles caching, and manages offline behaviour.",howItWorks:`A repository defines a contract (abstract class) in the domain layer and provides concrete implementations in the data layer:

\`\`\`dart
// The contract — what the app needs
abstract class StoryRepository {
  Future<Either<Failure, List<Story>>> fetchStories();
  Stream<List<Story>> watchStories();
}

// The implementation — how the app gets it
class StoryRepositoryImpl implements StoryRepository {
  StoryRepositoryImpl(this._remote, this._local);
  final StoryRemoteDataSource _remote;
  final StoryLocalDataSource _local;

  @override
  Future<Either<Failure, List<Story>>> fetchStories() async {
    try {
      final stories = await _local.cachedStories();    // offline-first read
      unawaited(_remote.refreshInBackground());         // sync, never blocks UI
      return Right(stories);
    } on CacheException catch (e) {
      return Left(CacheFailure(e.message));
    }
  }
}
\`\`\`

The BLoC or Cubit never sees \`StoryRemoteDataSource\` or \`StoryLocalDataSource\`. It calls \`repository.fetchStories()\` and gets data. The repository is where offline-first logic, caching strategy, and error mapping live.

At iStoria, every feature has at least one repository. The repository is the only thing the presentation layer knows about when it needs data. Whether that data comes from the API, the local Drift database, or PowerSync's sync layer is the repository's business — nobody else's.`,whenToUse:`**Use the repository pattern when:**

- You have more than one data source (API + cache, or local DB + remote).
- You want to swap implementations (mock for testing, different backend).
- You're building an offline-first app — the repository is where the offline logic lives.

**Skip it when:**

- The app has a single data source and no caching needs — a direct API call is simpler.
- You're prototyping and the data layer is a single function.`,pros:["Abstracts data sources — the UI doesn't know or care where data comes from","Centralizes caching and offline logic — one place to manage, not per-screen","Swappable implementations — mock the repository in tests without mocking the database","Pairs naturally with Either<Failure, T> — errors are values, not exceptions","Scales to 60+ modules — every feature has the same data-access shape"],cons:["Adds a layer of indirection — one more interface and implementation per feature","Can feel like ceremony for trivial data access (one API call, no caching)","Requires discipline to keep the contract lean — dumping every API call on one repository creates a god object"],alternatives:[],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"What is the difference between a repository and a data source?",a:"A data source is one source of data (an API client, a local database, a cache). A repository orchestrates multiple data sources behind one interface. The repository decides: read from cache first, fall back to API, update cache. Data sources don't know about each other; the repository does."}]},{slug:"either-failure-pattern",term:"Either<Failure, T> Pattern",title:"What is Either<Failure, T> in Flutter?",seoTitle:"What is Either<Failure, T>? Flutter Error Handling",description:"Either<Failure, T> is a functional error handling pattern that represents success (Right) or failure (Left) as a value — not an exception. Learn how it works and why it prevents crashes.",category:"Architecture",difficulty:"Intermediate",date:"2026-08-10",dateModified:"2026-08-10",definition:"Either<Failure, T> is a functional error-handling pattern from the dartz package where a function returns either a Left (containing a Failure) or a Right (containing the success value T). Instead of throwing exceptions on errors, you return them as values — making every error path an explicit fork the caller must handle.",howItWorks:`\`Either<L, R>\` is a union type — it holds either a Left value or a Right value, never both. By convention, Left holds the error (Failure) and Right holds the success (T):

\`\`\`dart
// A repository method returning Either<Failure, T>
Future<Either<Failure, List<Story>>> fetchStories() async {
  try {
    final stories = await _local.cachedStories();
    return Right(stories);  // success
  } on CacheException catch (e) {
    return Left(CacheFailure(e.message));  // failure as a value
  }
}

// The caller must handle both cases
final result = await repository.fetchStories();
result.fold(
  (failure) => showError(failure.message),
  (stories) => showStories(stories),
);
\`\`\`

The critical difference from exceptions: **the compiler doesn't force you to handle an exception**, but the type system forces you to handle an Either. You can't access the success value without acknowledging that a failure might exist.

At iStoria (99.9% crash-free across 350+ releases), this pattern is a core reason the app is stable. Every repository returns \`Either<Failure, T>\`. The UI renders failure states the same way it renders success states — there is no unhandled exception path that can crash the app.

A typical failure hierarchy:

\`\`\`dart
abstract class Failure {
  final String message;
  Failure(this.message);
}

class NetworkFailure extends Failure {
  NetworkFailure(super.message);
}

class CacheFailure extends Failure {
  CacheFailure(super.message);
}

class ServerFailure extends Failure {
  ServerFailure(super.message);
}
\`\`\``,whenToUse:`**Use Either<Failure, T> when:**

- You want to eliminate "forgot to handle the error path" bugs.
- You're using Clean Architecture — repositories return Either, not throw.
- You want error states to be first-class UI states (loading, error, success — all rendered).

**Skip it when:**

- The app is small and try/catch is sufficient.
- Your team finds the pattern adds cognitive load without proportional value.
- You use a framework (like Riverpod) that has its own error handling via AsyncValue.`,pros:["Eliminates unhandled exceptions — every error path is an explicit fork","Type-safe — you can't access the success value without acknowledging failure","Composable — fold, map, and getOrElse chain cleanly","Forces a consistent error UI — loading, error, and success are all values the UI renders","Core to holding 99.9% crash-free at iStoria"],cons:["Adds boilerplate — every method needs a Failure type and a fold","Not idiomatic Dart — Dart's native error handling is exceptions","Learning curve — teams new to functional programming need time to internalize Left/Right","The dartz package is not actively maintained — fpdart is the modern alternative"],alternatives:[],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"Should I use dartz or fpdart for Either?",a:"fpdart is the modern choice — it is actively maintained, has better Dart 3 integration (sealed classes, pattern matching), and offers additional types like TaskEither and Option. dartz works but hasn't been updated in years. At iStoria, we started with dartz; new features use fpdart."},{q:"Does Either<Failure, T> replace try/catch?",a:"It replaces throwing exceptions across layer boundaries. Inside a data source (network client, database), you still use try/catch — you catch the exception and wrap it in a Left(Failure). The Either is the contract between layers; try/catch is the implementation inside a layer."}]},{slug:"sentry-flutter",term:"Sentry for Flutter",title:"What is Sentry for Flutter?",seoTitle:"What is Sentry for Flutter? Crash Monitoring Guide",description:"Sentry is a crash monitoring and performance tracing platform for Flutter apps. Learn how it captures Dart and native crashes, performance traces, and session replays.",category:"Quality",difficulty:"Beginner",date:"2026-08-10",dateModified:"2026-08-10",definition:"Sentry is an error tracking and performance monitoring platform that captures unhandled exceptions, native crashes, and performance traces in real time. The Sentry Flutter SDK instruments Dart code, native iOS (Objective-C/Swift), and native Android (Kotlin/Java) layers, giving full-stack crash visibility in production.",howItWorks:`The Sentry Flutter SDK wraps the app's run zone to capture unhandled exceptions:

\`\`\`dart
await SentryFlutter.init(
  (options) {
    options.dsn = 'https://your-dsn@sentry.io/project';
    options.tracesSampleRate = 1.0;  // performance tracing
    options.profilesSampleRate = 1.0; // profiling
  },
  appRunner: () => runApp(MyApp()),
);
\`\`\`

Key capabilities:

1. **Crash capture** — Dart exceptions, Flutter framework errors, native iOS crashes (mach exceptions), and native Android crashes (NDK signals).
2. **Stack traces** — full Dart stack traces with source maps, even in obfuscated/release builds.
3. **Performance tracing** — traces slow operations (network calls, screen renders, database queries) with distributed tracing.
4. **Session replay** — reproduces the exact user interaction that led to a crash.
5. **Release tracking** — every crash is tagged with the release version, so you know which release introduced it.

At iStoria (6M+ users, 99.9% crash-free), Sentry is the first thing checked every morning. New crashes from the latest release are triaged within hours — before they become store reviews. PII is masked in Sentry events, and cleartext traffic is disabled so crash reports never contain sensitive data.`,whenToUse:`**Use Sentry when:**

- You need real-time crash monitoring in production.
- You want performance tracing alongside crash reports.
- Your app runs on both iOS and Android and you need unified crash visibility.

**Choose Firebase Crashlytics instead when:**

- You're already deep in the Firebase ecosystem and want to avoid another dependency.
- You need a free tier with no quota concerns.`,pros:["Best-in-class Dart stack traces — even in release builds with obfuscation","Unified iOS + Android + Dart crash visibility in one platform","Performance tracing — see slow network calls, render bottlenecks, and database queries","Release tracking — know exactly which release introduced a crash","Real-time alerts — get notified within minutes of a new regression"],cons:["Pricing scales with events — a 6M+ user app generates a lot of events","SDK adds a small runtime overhead — particularly with performance tracing at 100% sample rate","Dashboard complexity — the Sentry UI is powerful but not simple"],alternatives:[],relatedArticles:[],relatedCaseStudies:["istoria"],faqs:[{q:"Is Sentry better than Firebase Crashlytics?",a:"For Flutter specifically, Sentry has better Dart stack traces and richer performance tracing. Firebase Crashlytics is free, deeply integrated with Firebase, and sufficient for basic crash monitoring. At iStoria, we use Sentry. See our Sentry vs Firebase Crashlytics comparison."},{q:"How much does Sentry cost?",a:"Sentry has a free Developer tier (5,000 errors/month). Team and Business plans scale with event volume. For a 6M+ user app, expect to pay for the Business tier. Firebase Crashlytics is completely free, which is its main advantage."}]},{slug:"rxdart",term:"RxDart",title:"What is RxDart in Flutter?",seoTitle:"What is RxDart? Flutter Reactive Extensions Guide",description:"RxDart extends Dart streams with powerful operators like debounce, throttle, switchMap, and combineLatest. Learn how it powers complex reactive flows in Flutter.",category:"State Management",difficulty:"Advanced",date:"2026-08-10",dateModified:"2026-08-10",definition:"RxDart is a Dart library that extends the standard Stream API with functional reactive operators inspired by ReactiveX. It adds operators like debounce, throttle, switchMap, combineLatest, and BehaviorSubject on top of Dart's built-in streams, making complex asynchronous data flows composable and declarative.",howItWorks:`RxDart does NOT replace Dart streams — it enhances them. You wrap a Dart stream with RxDart operators to get composition power:

\`\`\`dart
import 'package:rxdart/rxdart.dart';

// Search-as-you-type: debounce, cancel previous, combine
final searchResults = searchTextSubject
    .debounceTime(Duration(milliseconds: 300))     // wait for typing to stop
    .distinctUniqueChanged()                        // skip duplicate queries
    .switchMap((query) =>                           // cancel previous search
        repository.search(query).asStream())
    .startWith([]);                                 // initial empty state
\`\`\`

Key operators:

1. **debounceTime** — wait for a burst of events to settle, then emit the last one. Perfect for search-as-you-type.
2. **throttleTime** — emit at most one event per time window. Perfect for button-tap debouncing.
3. **switchMap** — transform each event into a new stream, canceling the previous one. Critical for search cancellation.
4. **combineLatest** — combine multiple streams, emitting whenever any one changes. Perfect for combining user data from different sources.
5. **BehaviorSubject** — a StreamController that replays the last value to new listeners. The BLoC library uses this internally for state streams.

At iStoria, RxDart powers the search flow, the leaderboard refresh logic, and the sync status indicator. The reactive data layer (Drift streams + PowerSync sync) is composed with RxDart operators before reaching the BLoC.`,whenToUse:`**Use RxDart when:**

- You have complex stream compositions (debounce + cancel + combine).
- You need BehaviorSubject for state that should replay to new listeners.
- Your BLoC/Cubit has complex event transformers.

**Skip it when:**

- Your streams are simple — a single data source with no composition.
- You're new to reactive programming — start with plain Dart streams and graduate to RxDart when you hit its use cases.`,pros:["Powerful operators — debounce, throttle, switchMap, combineLatest make complex flows declarative","Works with existing Dart streams — no replacement, just enhancement","BehaviorSubject/ValueStream — replays last value to new listeners, critical for state management","Powers the flutter_bloc library — event transformers use RxDart internally"],cons:["Steep learning curve — ReactiveX operators are powerful but not intuitive","Debugging is harder — tracing through a chain of operators is less straightforward than stepping through imperative code","Memory management — stream subscriptions and subjects must be properly closed to avoid leaks","Can lead to over-engineering — simple flows that don't need operators get wrapped in RxDart anyway"],alternatives:[],relatedArticles:["managing-large-flutter-codebases"],relatedCaseStudies:["istoria"],faqs:[{q:"Is RxDart still needed in 2026?",a:"For complex stream compositions, yes. Dart's built-in streams don't have debounce, switchMap, or combineLatest. If you're building search-as-you-type, multi-stream composition, or complex BLoC event transformers, RxDart is the standard tool. For simple single-stream use cases, plain Dart streams suffice."},{q:"What is the difference between RxDart and Dart streams?",a:"Dart streams are the built-in async primitive. RxDart is a library that adds operators ON TOP of Dart streams. RxDart doesn't replace streams — it extends them with ReactiveX-style composition operators."}]}],t=[{slug:"bloc-vs-riverpod",title:"BLoC vs Riverpod: Which Flutter State Management Should You Choose?",seoTitle:"BLoC vs Riverpod: Flutter State Management Compared",description:"BLoC vs Riverpod for Flutter: a production-scale comparison of boilerplate, testing, debugging, and team adoption from a 6M-user codebase.",subjects:["BLoC","Riverpod"],category:"State Management",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`Use **BLoC** when you lead a team shipping a large, long-lived app where every state transition must be auditable and testable. Use **Riverpod** when you want less ceremony for a smaller app or a feature-team that moves fast and prefers compile-time safety over explicit event classes.

I run BLoC/Cubit across a 6M-user, 60+ module Flutter codebase at iStoria and I would pick it again for that scale. The enforced separation between events, states, and business logic pays for itself the first time a bug report says "the cart showed the wrong total" and you can replay the exact event stream in a unit test. Riverpod is excellent and I reach for it on greenfield side-projects — but for a squad of engineers who did not all write the original code, BLoC's explicitness is a load-bearing wall.`,detailedComparison:`## The core philosophical split

BLoC is **event-driven**: the UI dispatches events, a bloc maps events to states through a pure transformer, and the UI rebuilds on state changes. Every state transition has a named, typed event you can grep for. Riverpod is **reactive/declarative**: you declare providers that compute or hold state, and the UI watches them. Mutations happen by calling methods on a notifier; there is no separate event type.

This sounds academic until you inherit a codebase. With BLoC, \`SearchQueryChanged\` is a real class with a constructor and a field. With Riverpod, the same mutation is a method call on a notifier — just as valid, but harder to audit from a crash log alone.

## Boilerplate and learning curve

BLoC asks for more files: an event class, a state class, and the bloc itself. For a simple counter that feels absurd. For a checkout flow with six events, four states, and validation rules, the structure is exactly what keeps junior engineers from creating spaghetti. Riverpod's \`Notifier\` subclass with a few methods is leaner; a new hire can be productive in a day.

The honest trade-off: BLoC's boilerplate is a **constraint that scales**, Riverpod's brevity is a **velocity that needs discipline**.

## Testing

This is where BLoC wins decisively for teams. \`blocTest\` lets you pump a sequence of events and assert the exact emitted states:

\`\`\`dart
blocTest<CheckoutBloc, CheckoutState>(
  'emits [loading, success] on valid cart',
  build: () => CheckoutBloc(cartRepo: mockCart),
  act: (bloc) => bloc.add(const SubmitCheckoutPressed()),
  expect: () => [CheckoutLoading(), CheckoutSuccess(orderId: '123')],
);
\`\`\`

You cannot get that one-liner with Riverpod — you can test providers, but you assert on the resulting state, not on a replayed event timeline. For regression-heavy teams, BLoC's testability is its strongest argument.

## Scalability and team adoption

At 60+ modules with four engineers, BLoC's conventions (one bloc per feature, states as sealed unions, events named after user intent) make code **navigable**. A new engineer opens \`CheckoutBloc\` and sees every possible thing a user can do. Riverpod achieves the same with discipline, but nothing in the library forces it — I have seen Riverpod codebases where state mutations are scattered across widget callbacks.

## Tooling and debugging

BLoC has the **bloc_concurrency** and **hydrated_bloc** packages, plus the BlocObserver hook that logs every transition. Riverpod counters with compile-time safety (no \`Provider.of\` context lookups, no \`late\` initialization foot-guns) and excellent DevTools integration. Both are well-tooled; BLoC's runtime observability is slightly richer because events are first-class objects.

## Ecosystem maturity

Both are mature, well-documented, and widely used. BLoC predates Riverpod and has more community content; Riverpod (the successor to Provider) is the default recommendation in much of the newer Flutter community. Neither is going anywhere.`,comparisonTable:{headers:["Feature","BLoC","Riverpod"],rows:[["Paradigm","Event-driven (events → states)","Reactive providers / notifiers"],["Boilerplate","High (events, states, bloc)","Low to moderate"],["Learning curve","Steep","Moderate"],["Testability","Excellent (blocTest replays events)","Good (assert on state)"],["Compile-time safety","Good","Excellent (no context lookups)"],["Team scalability","Very strong (enforced structure)","Good (needs convention)"],["DevTools / observability","BlocObserver logs transitions","Provider list + DevTools"],["Persistence","hydrated_bloc (built-in)","Manual or shared_preferences"],["Community content volume","Larger (older)","Growing fast"],["Best for","Large teams, auditable flows","Lean teams, fast iteration"]]},codeComparison:`### Counter — BLoC

\`\`\`dart
// counter_event.dart
sealed class CounterEvent {}
class CounterIncrementPressed extends CounterEvent {}

// counter_state.dart
sealed class CounterState { final int value; const CounterState(this.value); }
class CounterInitial extends CounterState { const CounterInitial() : super(0); }
class CounterUpdated extends CounterState { const CounterUpdated(super.value); }

// counter_bloc.dart
class CounterBloc extends Bloc<CounterEvent, CounterState> {
  CounterBloc() : super(const CounterInitial()) {
    on<CounterIncrementPressed>((event, emit) =>
        emit(CounterUpdated(state.value + 1)));
  }
}

// usage
BlocBuilder<CounterBloc, CounterState>(
  builder: (_, state) => Text('\${state.value}'),
);
\`\`\`

### Counter — Riverpod

\`\`\`dart
final counterProvider = NotifierProvider<CounterNotifier, int>(() {
  return CounterNotifier();
});

class CounterNotifier extends Notifier<int> {
  @override
  int build() => 0;
  void increment() => state++;
}

// usage
Consumer(builder: (_, ref, __) {
  final count = ref.watch(counterProvider);
  return TextButton(
    onPressed: ref.read(counterProvider.notifier).increment,
    child: Text('$count'),
  );
});
\`\`\`

The BLoC version is ~30 lines across three files for a counter — that is the tax. For a feature with ten events and validation, that same structure is what keeps the codebase readable at 60+ modules.`,whenToChoose:{first:"**Choose BLoC when:** you lead a team of 3+ engineers on a long-lived app, you need every state transition auditable in tests and crash logs, you have complex multi-step flows (checkout, onboarding, sync), or you are regulated/enterprise where traceability matters. The boilerplate is the feature.",second:"**Choose Riverpod when:** you are a solo dev or a small team that values compile-time safety and fast iteration, your app is mostly CRUD or view-state, or you are prototyping and the event-class ceremony would slow you down. Pair it with a lint convention and it scales further than people give it credit."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["bloc","riverpod","reactive-programming"],faqs:[{q:"Is BLoC deprecated or being replaced by Riverpod?",a:"No. BLoC (felangel/bloc) is actively maintained and widely used in production at scale. Riverpod is more popular in newer greenfield projects, but BLoC remains the stronger choice for large teams that need explicit, testable state transitions."},{q:"Which has better performance?",a:"For the vast majority of apps, performance is not the deciding factor — both rebuild only the widgets that watch changed state. BLoC streams have slightly more overhead per event, but it is negligible compared to widget rebuild cost. Optimize widget granularity before swapping state management."},{q:"Can I use both in the same app?",a:"Yes, and many teams do during a migration. Use BLoC for complex feature flows and Riverpod for simple view-scoped state. The risk is cognitive overhead for new engineers, so set a convention and document it."}]},{slug:"bloc-vs-cubit",title:"BLoC vs Cubit: Which One Should You Actually Use?",seoTitle:"BLoC vs Cubit: Flutter State Management Compared",description:"BLoC vs Cubit: when the event-class ceremony is worth it and when Cubit's simpler API is the right call — from a team that runs both at 6M-user scale.",subjects:["BLoC","Cubit"],category:"State Management",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:'**Cubit is a BLoC without event classes.** Same package, same `BlocBuilder`, same testing infra — you just call methods (`emit`) instead of dispatching events. Use Cubit for state that changes through simple, internal logic (theme, onboarding step, a toggle). Use full BLoC for flows where **user intent and external triggers** must be traceable (checkout, auth, sync).\n\nIn our 60+ module codebase we use both: Cubit for lightweight feature state, BLoC for anything with a multi-step lifecycle or external inputs. The line is not aesthetic — it is whether you would ever need to ask "what events led to this state?" in a bug report.',detailedComparison:`## What Cubit actually is

Cubit is part of the \`bloc\` package. It extends the same base, emits the same state objects, and works with \`BlocBuilder\`, \`BlocListener\`, and \`BlocProvider\`. The only difference: instead of registering \`on<Event>\` handlers, you expose public methods that call \`emit\` directly. There are no event classes.

\`\`\`dart
class CounterCubit extends Cubit<int> {
  CounterCubit() : super(0);
  void increment() => emit(state + 1);
}
\`\`\`

That is the entire API. If you have ever felt BLoC's event files were overkill for a settings screen, Cubit exists for you.

## When the event class earns its keep

The event class is not ceremony for its own sake — it is an **audit trail**. Consider a checkout flow: \`SubmitCheckoutPressed\`, \`CouponApplied\`, \`PaymentMethodSelected\`, \`RetryAfterFailure\`. When a user reports "the order went through twice," you look at the BlocObserver log and see the exact event sequence with timestamps. With Cubit, the same mutations are method calls; the log shows state emissions but not the semantic trigger.

For a sync engine talking to PowerSync, events like \`SyncStarted\`, \`ConflictDetected\`, \`ConflictResolvedManually\` are the vocabulary of the system. Collapsing those into method calls would lose meaning.

## Testing differences

Both are testable with the same \`bloc_test\` package:

\`\`\`dart
// Cubit — act by calling methods
cubitTest<CounterCubit>(
  'increments',
  build: () => CounterCubit(),
  act: (cubit) => cubit.increment(),
  expect: () => [1],
);
\`\`\`

You lose the ability to replay an **event stream** in a test, because there are no events. For most Cubit use cases that is fine — you are testing state outputs, not event choreography.

## A pragmatic team rule

The convention we landed on after two years at scale:

- **Cubit** for state that is a pure function of user input with no meaningful "why did this happen?" question (toggles, form field values, pagination offset, local UI state).
- **BLoC** for anything with external inputs (network, database, sync engine), multi-step flows, or where business rules mean the same state can be reached by different paths and the path matters.

This keeps the 80% of feature state lean (Cubit) and reserves the event-class overhead for the 20% where it pays.`,comparisonTable:{headers:["Feature","BLoC","Cubit"],rows:[["Event classes","Required","None — methods instead"],["API surface","on<Event> handlers","Methods calling emit"],["Boilerplate","Higher (events + states + bloc)","Lower (states + cubit)"],["Audit trail","Events logged via BlocObserver","State emissions only"],["Testing","blocTest with event sequences","blocTest with method calls"],["Event transformers","Yes (bloc_concurrency)","No (not event-based)"],["Same package?","Yes (bloc)","Yes (bloc)"],["Migration effort","—","Trivial (Cubit ↔ BLoC)"],["Best for","Multi-step, external-input flows","Simple, internal-logic state"]]},codeComparison:`### Fetch-and-cache — BLoC

\`\`\`dart
sealed class ArticleEvent {}
class ArticleFetchRequested extends ArticleEvent {
  final String id; const ArticleFetchRequested(this.id);
}

sealed class ArticleState {}
class ArticleInitial extends ArticleState {}
class ArticleLoading extends ArticleState {}
class ArticleLoaded extends ArticleState { final Article a; const ArticleLoaded(this.a); }

class ArticleBloc extends Bloc<ArticleEvent, ArticleState> {
  ArticleBloc(this.repo) : super(ArticleInitial()) {
    on<ArticleFetchRequested>(_onFetch);
  }
  final ArticleRepo repo;
  Future<void> _onFetch(ArticleFetchRequested e, Emitter<ArticleState> emit) async {
    emit(ArticleLoading());
    final a = await repo.fetch(e.id);
    emit(ArticleLoaded(a));
  }
}
\`\`\`

### Fetch-and-cache — Cubit

\`\`\`dart
sealed class ArticleState {}
class ArticleInitial extends ArticleState {}
class ArticleLoading extends ArticleState {}
class ArticleLoaded extends ArticleState { final Article a; const ArticleLoaded(this.a); }

class ArticleCubit extends Cubit<ArticleState> {
  ArticleCubit(this.repo) : super(ArticleInitial());
  final ArticleRepo repo;
  Future<void> fetch(String id) async {
    emit(ArticleLoading());
    final a = await repo.fetch(id);
    emit(ArticleLoaded(a));
  }
}
\`\`\`

The Cubit is ~40% less code. For a single fetch that is the right call. If that flow later grows retries, conflict handling, and a manual refresh event, graduate it to a BLoC — the refactor is mechanical because the state classes stay identical.`,whenToChoose:{first:"**Choose BLoC when:** the flow has multiple triggers (user action + push notification + sync), you need `bloc_concurrency` for debouncing/dedup, or debugging requires an event timeline. The event class is documentation that the codebase cannot drift from.",second:'**Choose Cubit when:** the state changes through simple methods, there is one obvious trigger, and the "why did this happen?" question is trivially answered by reading the method. Start with Cubit; promote to BLoC when complexity arrives — they share the same package so the migration is painless.'},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["bloc","cubit"],faqs:[{q:"Is Cubit just a lighter BLoC?",a:"Yes — literally. Cubit is a base class in the bloc package. It omits event classes and lets you call emit from methods. Everything else (providers, builders, testing) is identical, so you can migrate between them with minimal effort."},{q:"Can I switch from Cubit to BLoC later without a rewrite?",a:"Yes. The state classes and UI layer (BlocBuilder/BlocProvider) stay exactly the same. You add event classes and convert methods to `on<Event>` handlers. The refactor is mechanical and low-risk."},{q:"Does Cubit support event transformers like restartable/droppable?",a:"No — event transformers operate on the event stream, and Cubit has no events. If you need debouncing or dedup on triggers, either implement it inside the method (e.g. a Timer) or graduate to a full BLoC with `bloc_concurrency`."}]},{slug:"riverpod-vs-provider",title:"Riverpod vs Provider: Why the Flutter Community Moved On",seoTitle:"Riverpod vs Provider: Flutter DI Compared",description:"Riverpod vs Provider: compile-time safety, no BuildContext dependency, and testability — why Riverpod replaced Provider in modern Flutter codebases.",subjects:["Riverpod","Provider"],category:"State Management",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:"**Use Riverpod. Provider is effectively legacy.** Riverpod was written by the same author (Rémi Rousselet) specifically to fix Provider's design flaws — `Provider.of` runtime crashes, `BuildContext` coupling, and test friction. There is no scenario where a new Flutter project in 2026 should start with Provider.\n\nIf you inherit a Provider codebase, migrate incrementally — they coexist — but every new feature should be Riverpod. I would not greenlight a new project using Provider today, full stop.",detailedComparison:`## The history

Provider was the first widely-adopted DI/state solution for Flutter, and the Flutter team even featured it in samples. But its reliance on \`BuildContext\` for lookups created real problems: runtime \`ProviderNotFoundException\`, untestable widgets without a tree of ancestors, and implicit dependencies. Rémi Rousselet wrote Riverpod to solve exactly these issues — it is Provider's deliberate successor.

## Compile-time safety

Provider lookups happen at runtime:

\`\`\`dart
final user = Provider.of<UserModel>(context); // throws if not found
\`\`\`

Riverpod references are resolved at compile time through generated provider objects:

\`\`\`dart
final user = ref.watch(userProvider); // resolved at compile time
\`\`\`

If \`userProvider\` does not exist, the code does not compile. This alone eliminates a whole class of runtime crashes that plague Provider codebases.

## No BuildContext dependency

Provider is bound to the widget tree — you need a \`BuildContext\` to read it, which means business logic in non-widget code has to thread context through or use workarounds. Riverpod providers are independent objects; you can read them in a repository, a test, or a background isolate. This makes the architecture cleaner and testing trivial.

## Testing

Provider tests require building a \`ProviderScope\`/\`MultiProvider\` ancestor tree and pumping a widget. Riverpod tests create a \`ProviderContainer\` and read the provider directly — no widget tree needed:

\`\`\`dart
final container = ProviderContainer();
expect(container.read(countProvider), 0);
\`\`\`

For a team that cares about unit-testing business logic without a widget harness, this is a massive quality-of-life win.

## Migration story

Provider and Riverpod coexist fine — you can wrap the app in both \`MultiProvider\` and \`ProviderScope\` and migrate feature by feature. The risk of a big-bang rewrite is never worth it. Migrate the next feature you touch and let attrition do the rest.

## DevTools and debugging

Riverpod's DevTools integration shows a live provider graph — every provider, its current value, its dependencies, and which widgets are listening. When a provider rebuilds unexpectedly or you have a circular dependency, the graph view points you at the problem in seconds. Provider has no equivalent; you are back to \`debugPrint\` and \`Provider.of\` breakpoints. For a team that debugs state issues weekly, this is a meaningful day-to-day advantage that compounds as the provider graph grows.`,comparisonTable:{headers:["Feature","Riverpod","Provider"],rows:[["Resolution","Compile-time","Runtime (throws if missing)"],["BuildContext dependency","No","Yes (required for lookup)"],["Author","Rémi Rousselet","Rémi Rousselet (older)"],["Status","Active, recommended","Maintenance / legacy"],["Testing","ProviderContainer, no widget tree","Needs widget tree + MultiProvider"],["Code generation","Optional (riverpod_generator)","None"],["AutoDispose / family","First-class","Limited"],["Learning curve","Moderate","Low (but footguns)"],["Best for","New projects","Legacy maintenance only"]]},codeComparison:`### Dependency injection — Provider

\`\`\`dart
// must provide in the tree
MultiProvider(
  providers: [
    Provider<AuthRepo>(create: (_) => AuthRepo()),
    ChangeNotifierProvider<UserModel>(create: (_) => UserModel()),
  ],
  child: MyApp(),
);

// reading — runtime lookup, throws if missing
final repo = context.read<AuthRepo>();
\`\`\`

### Dependency injection — Riverpod

\`\`\`dart
// declare providers anywhere
final authRepoProvider = Provider((ref) => AuthRepo());
final userModelProvider = NotifierProvider<UserNotifier, User>(UserNotifier.new);

// reading — compile-time resolved
Consumer(builder: (_, ref, __) {
  final repo = ref.read(authRepoProvider);
});

// testable without a widget tree
void main() {
  final container = ProviderContainer();
  expect(container.read(authRepoProvider), isA<AuthRepo>());
}
\`\`\`

The Riverpod version is testable in a pure Dart test, has no runtime lookup risk, and the provider graph is explicit. There is no contest for new work.`,whenToChoose:{first:"**Choose Riverpod when:** you are starting a new project or feature, you want compile-time safety and testability, or you are building an architecture where business logic lives outside widgets. This is the default for all new Flutter work.",second:"**Choose Provider when:** you are maintaining an existing Provider codebase and a full rewrite is not justified. Wrap new features in Riverpod and migrate opportunistically. Do not start new projects with Provider."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["riverpod","dependency-injection"],faqs:[{q:"Is Provider officially deprecated?",a:"Not marked deprecated on pub.dev, but it is in maintenance mode and the Flutter team and its own author recommend Riverpod for new work. Treat it as legacy for new project decisions."},{q:"Is the Riverpod learning curve steep?",a:"Moderate. The concepts (providers, ref, autoDispose, family) take a day to internalize. Code generation with riverpod_generator reduces boilerplate further. It is far less steep than BLoC."},{q:"Can Provider and Riverpod coexist during migration?",a:"Yes. Wrap the app in both MultiProvider and ProviderScope. Migrate one feature at a time. The two do not conflict because Riverpod does not use the widget tree for lookups."},{q:"Should I learn Riverpod with or without code generation?",a:"Start without it — learn the provider types, `ref`, `autoDispose`, and `family` by writing them longhand so the mental model sticks. Once that clicks, adopt `riverpod_generator` (`@riverpod` annotations) for new providers; it reduces boilerplate, gives you safer naming, and generates the boilerplate you would hand-write anyway. The generated API is identical to the manual one, so the knowledge transfers both ways."},{q:"What about InheritedWidget — is that not enough?",a:"InheritedWidget is the Flutter primitive both Provider and Riverpod build on, but it has real pain points: no compile-time safety, no auto-dispose, no family parameters, and lookups are O(1) but require a `BuildContext`. Provider wraps InheritedWidget to make it bearable; Riverpod abstracts it away entirely. For anything beyond passing a theme down the tree, reach for Riverpod instead of raw InheritedWidget."}]},{slug:"bloc-vs-getx",title:"BLoC vs GetX: The State Management Argument Settled",seoTitle:"BLoC vs GetX: Flutter State Management Compared",description:"BLoC vs GetX: architecture, testability, dependencies, and long-term maintainability — why production teams pick BLoC over GetX's all-in-one toolkit.",subjects:["BLoC","GetX"],category:"State Management",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:"**Use BLoC for any team or long-lived app. Use GetX only for rapid prototypes where you accept the technical debt.** GetX bundles state management, routing, DI, localization, and networking into one package with a `.obs` / `.obsX` reactive API that is genuinely fast to build with. The cost is tight coupling to a framework with non-standard patterns, a dependency surface that spans your entire app, and an architecture that does not scale to a multi-engineer codebase.\n\nI would not allow GetX in a production codebase with more than one engineer. For a weekend hackathon, it is fine. The speed you gain in week one, you pay back tenfold in year two.",detailedComparison:"## Scope and coupling\n\nGetX is not a state management library — it is an **application framework**. It provides routing (`Get.to`), dependency injection (`Get.put`), localization, theming, networking, and state (`.obs`, `GetBuilder`). That breadth is the appeal: one dependency, no wiring. It is also the problem: every layer of your app depends on GetX, and swapping any one piece out means rewriting how you navigate, inject, and translate.\n\nBLoC does one thing — state management — and composes with your own routing (go_router), DI (get_it/riverpod/inherited), and networking (dio/http) choices. That separation is what lets a 50-module codebase evolve without a straitjacket.\n\n## Reactive model\n\nGetX's `.obs` observables are simple:\n\n```dart\nfinal count = 0.obs;\ncount.value++;\nObx(() => Text('${count.value}'));\n```\n\nThat is undeniably fast to write. The trade-off: state is a bag of mutable observables with no enforced structure, no event traceability, and no compile-time guarantees about what triggers a rebuild. At scale, this devolves into the classic \"spaghetti of observables\" problem.\n\nBLoC forces every mutation through a typed event, which is more code but produces an auditable, testable state machine.\n\n## Testability\n\nBLoC is designed for testing: `blocTest` replays events and asserts states, pure and deterministic. GetX controllers are testable but rely on the GetX runtime (`Get.testMode`), and the global `Get` singleton (routing, DI) makes isolated unit tests harder. For a team practicing TDD or regression-heavy testing, BLoC is the clear winner.\n\n## Architecture and long-term cost\n\nGetX encourages putting logic in `GetxController` classes and calling them from anywhere via `Get.find<T>()` — a service-locator pattern with global mutable state. This is fast initially and fragile long-term: hidden dependencies, test isolation problems, and coupling that resists refactoring. BLoC's explicit `BlocProvider` dependency graph and unidirectional data flow map cleanly onto Clean Architecture layers, which is why production teams standardize on it.",comparisonTable:{headers:["Feature","BLoC","GetX"],rows:[["Scope","State management only","All-in-one framework"],["Coupling","Low (composable)","High (entire app depends on it)"],["Reactive API","Events → states",".obs observables"],["Boilerplate","High","Very low"],["Testability","Excellent (blocTest)","Limited (global runtime)"],["DI","Bring your own","Get.put / Get.find (global)"],["Routing","Bring your own (go_router)","Built-in (Get.to)"],["Architecture fit","Clean Architecture friendly","Service-locator pattern"],["Team scalability","Strong","Poor"],["Best for","Production / team apps","Prototypes / solo hacks"]]},codeComparison:`### Counter — GetX

\`\`\`dart
class CounterController extends GetxController {
  final count = 0.obs;
  void increment() => count.value++;
}

// register once
Get.put(CounterController());

// usage — global lookup
final c = Get.find<CounterController>();
Obx(() => Text('\${c.count.value}'));
\`\`\`

### Counter — BLoC

\`\`\`dart
sealed class CounterEvent {}
class Increment extends CounterEvent {}

class CounterBloc extends Bloc<CounterEvent, int> {
  CounterBloc() : super(0) {
    on<Increment>((_, emit) => emit(state + 1));
  }
}

// usage — explicit dependency
BlocProvider(
  create: (_) => CounterBloc(),
  child: BlocBuilder<CounterBloc, int>(
    builder: (_, count) => Text('$count'),
  ),
);
\`\`\`

GetX is ~40% less code and reads simpler. But notice \`Get.find<CounterController>()\` — that is a global lookup with no compile-time guarantee the controller is registered. In a 50-module app, that is exactly the kind of hidden dependency that makes onboarding and testing painful. BLoC's \`BlocProvider\` makes the dependency explicit and scoped.`,whenToChoose:{first:"**Choose BLoC when:** more than one engineer will touch the code, the app will live longer than a few months, you need testable and auditable state, or you want to compose best-in-class libraries for routing/DI/networking instead of an all-in-one. This is the production choice.",second:"**Choose GetX when:** you are solo, prototyping fast, the app is throwaway or short-lived, and you value immediate velocity over long-term maintainability. Understand you are buying speed with technical debt — budget a rewrite if the app survives."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["bloc","getx","dependency-injection"],faqs:[{q:"Why do people hate on GetX so much?",a:"Because it tightly couples an entire app to one package with non-standard, global-state patterns that do not scale to teams. It is not that the API is bad — it is fast — but the architectural cost shows up months later in testability and refactor friction. For solo prototypes it is genuinely productive; for team production code it is a liability."},{q:"Is GetX faster than BLoC at runtime?",a:"Marginally, for trivial benchmarks, because `.obs` rebuilds are lightweight. But state management overhead is almost never the bottleneck in a real app — widget rebuild cost and I/O dominate. Do not choose based on micro-benchmarks."},{q:"Can I migrate from GetX to BLoC?",a:"Yes, but it is a real refactor because GetX touches routing and DI too, not just state. Plan it feature-by-feature and introduce go_router + get_it alongside the BLoC migration. Do not attempt a big-bang rewrite."},{q:"Is GetX safe to use for just routing or DI without the state management?",a:"Technically yes — you can use `Get.to` for navigation without adopting `.obs` — but I would still avoid it. Once GetX is in your dependency graph, the global `Get` singleton is everywhere, and new engineers will reach for `Get.find` and `.obs` because they are the path of least resistance. If you only need routing, use `go_router`; if you only need DI, use `get_it` or Riverpod. Compose single-purpose libraries instead of importing a framework that wants to own every layer."}]},{slug:"riverpod-vs-bloc-state",title:"Riverpod vs BLoC for Performance: A Production Benchmark",seoTitle:"Riverpod vs BLoC: Performance & Rebuilds Compared",description:"Riverpod vs BLoC performance: rebuild granularity, stream overhead, memory, and large-list scrolling — measured from a 6M-user Flutter app.",subjects:["Riverpod","BLoC"],category:"State Management",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:"**For 99% of apps, performance is not the deciding factor between Riverpod and BLoC — both rebuild only what watches changed state.** The measurable differences are at the margins: BLoC's stream-based event pipeline has slightly more overhead per emission, while Riverpod's fine-grained `select` gives more surgical rebuild control. At 6M users with feed scrolling, infinite lists, and real-time sync, neither has been a performance bottleneck for us.\n\nChoose on **architecture and team fit**, not micro-benchmarks. If you are hitting rebuild problems, the fix is widget granularity and `select`/`buildWhen`, not swapping your state library.",detailedComparison:"## Rebuild granularity\n\nBoth libraries rebuild only widgets that observe changed state — but the controls differ.\n\nRiverpod's `select` lets a widget watch a **slice** of a provider's state and rebuild only when that slice changes:\n\n```dart\nfinal userName = ref.watch(userProvider.select((u) => u.name));\n```\n\nBLoC's `buildWhen` on `BlocBuilder` does the same:\n\n```dart\nBlocBuilder<UserBloc, UserState>(\n  buildWhen: (prev, curr) => prev.name != curr.name,\n  builder: (_, s) => Text(s.name),\n);\n```\n\nFunctionally equivalent. Riverpod's `select` is slightly more ergonomic and composable across multiple providers; BLoC's `buildWhen` is per-builder. Neither has a meaningful perf edge here.\n\n## Stream overhead (BLoC)\n\nBLoC emits states through an `EventSink` → transformer → `Stream<State>` pipeline. Each event flows through `on<Event>`, an emitter, and the stream before listeners rebuild. For high-frequency events (scrolling, drag updates, sensor streams at 60Hz) that pipeline adds micro-overhead per event.\n\nIn practice, I have only seen this matter for **sensor/joystick input at 60+ Hz**, where collapsing events with `bloc_concurrency` (`droppable` or `restartable`) or moving to a raw `ValueNotifier` for that one stream is the fix. For normal UI, it is invisible.\n\n## Provider overhead (Riverpod)\n\nRiverpod providers are lightweight objects with a dependency graph. Reading a provider is cheap; the cost is in **how many widgets rebuild**, not in the provider mechanism. `autoDispose` providers clean up when no longer watched, keeping memory bounded — useful for per-item providers in long lists.\n\n## Large-list scrolling\n\nThis is where people wrongly blame state management. A janky infinite list is almost always a **widget rebuild cost** problem, not a BLoC/Riverpod problem. The fixes are identical regardless of library: `ListView.builder` (not `Column`), `const` constructors, `RepaintBoundary` around heavy items, `select`/`buildWhen` to avoid rebuilding the whole row when one field changes, and keys on items.\n\nAt iStoria we render feed lists of 60+ module cards with BLoC and the jank disappeared once we added `buildWhen` and `RepaintBoundary` — not after considering a library swap.\n\n## Memory footprint\n\nBLoC blocs stay alive as long as their `BlocProvider` is in the tree; you manage lifecycle manually. Riverpod's `autoDispose` modifier frees providers automatically when no widget watches them, which is friendlier for transient state. For long-lived app state, both are comparable in memory.\n\n## Cold start and initialization\n\nThere is a subtle difference at app launch. BLoC initializes eagerly when `BlocProvider(create:)` runs in the widget tree, so you control exactly when each bloc spins up by where you place the provider. Riverpod providers are lazy by default — they are created on first `ref.watch`/`ref.read` — which means less wasted initialization for features the user has not visited yet. For a 50-module app where not every screen is reached in a session, lazy initialization is a real cold-start win. You can make Riverpod eager with `keepAlive`, and you can make BLoC lazy with `lazy: true` on `BlocProvider`, so neither is locked in — but the defaults favor Riverpod for startup cost.",comparisonTable:{headers:["Metric","Riverpod","BLoC"],rows:[["Rebuild granularity","select() — slice-level","buildWhen — per-builder"],["Per-emission overhead","Very low","Low (stream pipeline)"],["High-frequency events (60Hz)","Handle natively","Use bloc_concurrency"],["Auto-cleanup","autoDispose modifier","Manual (BlocProvider lifecycle)"],["Large-list friendliness","Good with select","Good with buildWhen"],["Memory for transient state","Excellent (autoDispose)","Good (manual scope)"],["DevTools rebuild tracking","Provider list","BlocObserver transitions"],["Winner for raw micro-perf","Marginal","Marginal"],["Real bottleneck?","Widget rebuild cost","Widget rebuild cost"]]},codeComparison:`### Rebuild a single field — Riverpod

\`\`\`dart
class UserNotifier extends Notifier<User> {
  @override
  User build() => User(name: '', avatar: '', bio: '');
  void updateBio(String b) => state = state.copyWith(bio: b);
}

// only rebuilds when \`name\` changes — avatar/bio updates skip this widget
final name = ref.watch(userProvider.select((u) => u.name));
\`\`\`

### Rebuild a single field — BLoC

\`\`\`dart
BlocBuilder<UserBloc, UserState>(
  buildWhen: (p, c) => p.name != c.name,
  builder: (_, s) => Text(s.name),
);
\`\`\`

Both achieve the same surgical rebuild. The performance lesson: **neither library is your bottleneck**. Profile widget rebuilds with the Flutter Performance overlay and DevTools before touching your state architecture.`,whenToChoose:{first:"**Choose Riverpod for perf when:** you have many transient providers and want automatic cleanup (`autoDispose`), or you prefer `select` ergonomics for fine-grained rebuilds. Also the default if you simply prefer Riverpod's API.",second:"**Choose BLoC for perf when:** you need event transformers (`bloc_concurrency`) to debounce/dedupe high-frequency events, or your team already standardized on BLoC. Performance alone almost never justifies a swap either direction."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["riverpod","bloc","reactive-programming"],faqs:[{q:"Is BLoC slower because of streams?",a:"Marginally per emission, but not measurably for normal UI. The stream pipeline adds microseconds. It only matters at high-frequency event rates (60Hz+ input), where bloc_concurrency transformers collapse events anyway."},{q:"Which uses less memory?",a:"Roughly comparable for long-lived state. Riverpod's autoDispose gives better memory behavior for transient/per-item providers because they free automatically. BLoC requires manual lifecycle management via BlocProvider scoping."},{q:"My list scrolls janky — should I switch state libraries?",a:"No. Switch to ListView.builder, add const constructors, wrap heavy items in RepaintBoundary, and use select/buildWhen to avoid rebuilding whole rows. Jank in lists is a widget-rebuild problem, not a state-management problem."},{q:"Does Riverpod's autoDispose have a performance cost?",a:"autoDispose providers tear down their state when no listener watches them, and rebuilding them on re-subscription has a small cost proportional to what the provider does. For trivial providers (a computed value, a filter flag) that cost is negligible. For expensive providers (a stream subscription, a heavy computation) it can matter — in that case keep the provider alive longer (a `keepAlive` link or a parent that stays subscribed) rather than disabling autoDispose globally. The default is good; tune the exceptions."},{q:"How do I profile which widgets rebuild?",a:"Use the Flutter DevTools Performance overlay and the 'Track widget rebuilds' option in the inspector. Both Riverpod and BLoC show up as rebuild sources there. If a widget rebuilds more than expected, narrow the watch with `select` or `buildWhen` before considering structural changes. The profiler tells you *what* rebuilds; your job is to make it rebuild *less*."}]},{slug:"drift-vs-hive",title:"Drift vs Hive: Local Database for Flutter Offline-First Apps",seoTitle:"Drift vs Hive: Flutter Local Storage Compared",description:"Drift vs Hive: relational SQL with reactive queries vs key-value NoSQL — which to pick for offline-first Flutter, from a PowerSync+Drift production codebase.",subjects:["Drift","Hive"],category:"Data & Storage",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:"**Use Drift for structured, relational data with complex queries. Use Hive for simple key-value or document storage.** Drift gives you SQLite with type-safe Dart DSL, reactive `watch()` queries, and migrations — the right tool when your data has relationships, joins, and a schema that evolves. Hive is a fast NoSQL box (now backed by `isar` in CE) for blobs, cached responses, and settings.\n\nAt iStoria we run **Drift as the local source of truth** under PowerSync for a 6M-user offline-first app. Hive is not in the stack — once you need queries, joins, and reactive UI updates, a relational database wins decisively.",detailedComparison:`## Data model and query power

Drift is a **relational ORM over SQLite**. You define tables as Dart classes, write queries in a type-safe DSL (or raw SQL), and get compile-time-checked results. Joins, aggregations, filtering, indexing — all first-class.

Hive is a **key-value NoSQL store**. You write Dart objects to boxes keyed by a string or int. There is no query language; you load a box and filter in Dart. That is fast for "get by key" and hopeless for "give me all users created last week who have a pending order."

\`\`\`dart
// Drift — a real query
final recent = await (select(users)
  ..join([
    innerJoin(orders, orders.userId.equalsExp(users.id)),
  ])
  ..where(users.createdAt.isBiggerThanValue(weekAgo))
  ..orderBy([OrderingTerm.desc(users.createdAt)]))
  .map((row) => row.readTable(users)).get();
\`\`\`

There is no Hive equivalent — you would load the whole users box and filter in memory.

## Reactivity

Drift's killer feature is **reactive queries** via \`watch()\`:

\`\`\`dart
Stream<List<User>> watchUsers() => select(users).watch();
\`\`\`

The stream emits a new result whenever the underlying rows change. Wire that to a BLoC/Riverpod provider and the UI updates automatically when data changes — no manual invalidation. For offline-first apps, this is how you keep every screen in sync as PowerSync writes flow in.

Hive has \`box.listenable()\` for \`ValueListenableBuilder\`, but it notifies on the whole box, not a query result. Fine for a settings screen, inadequate for a relational UI.

## Type safety and migrations

Drift generates typed row classes and a typed database companion. Schema changes go through migration steps (\`onUpgrade\`) with versioned schemas. This is real database engineering — non-trivial, but exactly what a production app needs. Hive boxes are schemaless; adding a field means handling null defaults yourself, and there is no migration story beyond versioned box names.

## Performance characteristics

Hive is extremely fast for point reads/writes (it memory-maps files). Drift/SQLite is fast for queries that can use indexes and is the only option for complex joins. For bulk inserts, Drift's batch APIs are efficient; for single-object writes, Hive wins on raw speed. In a real app the bottleneck is network sync, not local storage speed.`,comparisonTable:{headers:["Feature","Drift","Hive"],rows:[["Model","Relational (SQLite ORM)","Key-value NoSQL"],["Query language","Type-safe DSL + raw SQL","None (filter in Dart)"],["Joins / aggregations","First-class","Not supported"],["Reactive queries","watch() per query","box.listenable() (whole box)"],["Migrations","Versioned, explicit steps","Schemaless (manual)"],["Type safety","Generated row classes","Manual adapters"],["Best data shape","Relational, structured","Flat, key-value, blobs"],["Sync integration","PowerSync, Supabase","Manual"],["Learning curve","Moderate (SQL + DSL)","Low"],["Best for","Offline-first structured apps","Cache, settings, simple docs"]]},codeComparison:`### Insert + reactive query — Drift

\`\`\`dart
// table
class Users extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get name => text()();
}

// reactive stream
Stream<List<User>> watchUsers() => select(users).watch();

// insert
await into(users).insert(UsersCompanion.insert(name: 'Aisha'));
// UI watching watchUsers() rebuilds automatically
\`\`\`

### Insert + listen — Hive

\`\`\`dart
// open box
final box = await Hive.openBox<User>('users');
// write
await box.put('u1', User(name: 'Aisha'));
// listen — fires on ANY box change, you refilter in Dart
box.listenable().addListener(() {
  final all = box.values.where((u) => u.name.isNotEmpty);
});
\`\`\`

Drift's \`watch()\` emits the precise query result on relevant writes. Hive's listenable fires on every box mutation and forces you to refilter. For a relational UI, Drift is categorically better.`,whenToChoose:{first:"**Choose Drift when:** your data has relationships (users → orders → items), you need joins/filtering/aggregation, you want reactive UI updates from local writes, your schema evolves and needs migrations, or you integrate with PowerSync/Supabase for sync. This is the offline-first production choice.",second:"**Choose Hive when:** you need a fast key-value cache (HTTP responses, image metadata), app settings, a shopping cart blob, or any flat store with no relational queries. Simple, fast, and the right tool for that job — but do not force it to be a database."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["drift","powersync","repository-pattern"],faqs:[{q:"Can I use Hive as my main database?",a:"You can, but you will regret it once you need queries. Hive is a key-value store; anything beyond point lookups means loading boxes into memory and filtering in Dart. For a real app with relational data, use Drift or Isar."},{q:"Is Drift hard to learn?",a:"Moderate. You need basic SQL and the Drift DSL. The reactive watch() and generated classes pay off fast. Migrations take care but are well-documented. For a production app it is a necessary investment."},{q:"Does Hive work with PowerSync?",a:"No. PowerSync syncs SQLite tables. If you want local-first sync, the local DB is Drift (or raw sqflite) by necessity. Hive cannot participate in that pipeline."},{q:"What about Isar — is that a better middle ground?",a:"Isar is an excellent NoSQL database that supports indexing and querying (unlike Hive) and is very fast. It sits between Hive and Drift: more powerful than key-value, but still not relational SQL. If your data is document-shaped and you need indexed lookups without joins, Isar is viable. But once you need joins, reactive queries, or PowerSync sync, Drift over SQLite is still the right answer. For our offline-first production stack, the relational model and sync integration make Drift non-negotiable."}]},{slug:"drift-vs-sqflite",title:"Drift vs sqflite: Should You Write Raw SQL in Flutter?",seoTitle:"Drift vs sqflite: Flutter SQLite Compared",description:"Drift vs sqflite: type safety, reactive queries, migrations, and boilerplate — why production Flutter teams layer Drift over raw sqflite.",subjects:["Drift","sqflite"],category:"Data & Storage",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:"**Use Drift. It sits on top of sqflite (or native SQLite) and adds type safety, reactive `watch()` queries, generated row classes, and managed migrations — for free.** Raw sqflite means hand-writing SQL strings, manually mapping rows to objects, and no reactivity. There is almost no scenario where a production Flutter app should use raw sqflite directly.\n\nThe only reason to touch sqflite directly is if you are evaluating a raw query in a reproducible script. For an app, Drift is the abstraction layer sqflite always needed.",detailedComparison:`## What sqflite gives you

The \`sqflite\` package is a thin binding over the native SQLite plugin. You open a database, execute raw SQL strings, and read back \`List<Map<String,dynamic>>\`:

\`\`\`dart
final db = await openDatabase('app.db');
await db.execute('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)');
final rows = await db.rawQuery('SELECT * FROM users WHERE name = ?', ['Aisha']);
\`\`\`

Functional, but every query is a stringly-typed contract. Rename a column and the compiler will not warn you — you discover it at runtime.

## What Drift adds

Drift is a layer **over** sqflite (or the newer \`sqlite3\` native backend). You define tables as Dart classes, and code generation produces typed row classes, companions, and a database class:

\`\`\`dart
class Users extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get name => text()();
}

final user = await (select(users)..where((u) => u.name.equals('Aisha'))).getSingle();
\`\`\`

Rename \`name\` and the build fails. That is the difference.

## Reactive queries

This is the decisive feature. \`select(users).watch()\` returns a \`Stream\` that re-emits whenever the table changes. sqflite has no equivalent — you poll, or build your own invalidation layer. For reactive Flutter UI that updates when local data changes, Drift removes an entire class of plumbing.

## Migrations

Drift migrations are versioned and explicit:

\`\`\`dart
MigrationStrategy get migration => MigrationStrategy(
  onCreate: (m) => m.createAll(),
  onUpgrade: (m, from, to) async {
    if (from < 2) await m.addColumn(users, users.email);
  },
);
\`\`\`

sqflite forces you to hand-write \`onUpgrade\` with raw \`ALTER TABLE\` strings and version constants. Doable, error-prone, and where most production data loss happens.

## When raw sqflite still makes sense

Rarely. If you are building a throwaway script, a tiny app with one table and no queries, or you have an existing SQL-heavy codebase you cannot refactor — maybe. Even then, wrapping new tables in Drift incrementally is usually worth it.

## Testing and DI

Drift makes your data layer testable in ways raw sqflite cannot match. You can run the entire database in memory (\`NativeDatabase.memory()\`) for tests — no file cleanup, no state leakage between test cases — and inject it through a repository interface. Every query becomes a pure, deterministic function of the data you seed. With raw sqflite, you are managing temp database files and teardown logic in every test file. For a team that unit-tests repositories and use cases against a real SQL engine, this in-memory mode is a quiet but significant advantage.`,comparisonTable:{headers:["Feature","Drift","sqflite"],rows:[["Layer","ORM over sqflite/sqlite3","Raw SQLite binding"],["Query style","Type-safe DSL + raw SQL fallback","Raw SQL strings"],["Compile-time checks","Yes (generated)","No (runtime errors)"],["Row mapping","Generated classes","Manual Map<String,dynamic>"],["Reactive queries","watch() Stream","None (poll/manual)"],["Migrations","Versioned, typed strategy","Hand-written onUpgrade"],["Boilerplate","Low (generated)","High (manual mapping)"],["Raw SQL escape hatch","Yes (customSelect)","Native"],["Best for","Any production app","Scripts, legacy, tiny apps"]]},codeComparison:`### Reactive user query — sqflite

\`\`\`dart
final db = await openDatabase('app.db');

Future<List<Map<String,dynamic>>> getUsers() {
  return db.rawQuery('SELECT * FROM users');
}
// no reactivity — UI must manually refetch after writes
\`\`\`

### Reactive user query — Drift

\`\`\`dart
class Users extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get name => text()();
}

// reactive — UI rebuilds automatically on change
Stream<List<User>> watchUsers() => select(users).watch();
\`\`\`

The sqflite version gives you a \`Future\` of raw maps. The Drift version gives you a typed \`Stream\` that updates the UI for free. That is the entire argument.`,whenToChoose:{first:"**Choose Drift when:** you are building a real app with a database. The type safety, reactive queries, and managed migrations save hours of bugs. This is the default; reach for it unless you have a specific reason not to.",second:"**Choose sqflite when:** you are writing a one-off script, maintaining a legacy codebase that already uses it, or have a single trivial table where code generation feels disproportionate. Even then, consider Drift for any new table."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["drift","repository-pattern"],faqs:[{q:"Is Drift slower than sqflite?",a:"Negligibly. Drift adds a thin mapping layer over the same SQLite engine. For hot-path queries you can always drop to raw SQL via customSelect. The productivity and safety gains vastly outweigh the microseconds of overhead."},{q:"Does Drift require code generation?",a:"Yes — it uses build_runner to generate row classes and the database. This is a one-time `dart run build_runner build` in your workflow (we run it in CI). The generated code is what gives you compile-time safety."},{q:"Can I use raw SQL in Drift when I need to?",a:"Yes. Drift exposes customSelect/customStatement for arbitrary SQL, and you can map results to generated classes. You get the escape hatch without losing the typed API for the 95% case."},{q:"Can I migrate an existing sqflite app to Drift incrementally?",a:"Yes, but it is a real migration, not a drop-in. You define your existing tables as Drift table classes, set the schema version to match your current database, and write a no-op migration strategy (`onUpgrade` that does nothing if the version matches) so Drift opens the existing `.db` file without recreating it. Then you replace raw queries one repository at a time. The risk is schema drift between your Drift table definitions and what is actually on disk — version your migration carefully and test against a real production database copy before shipping."},{q:"Does Drift work well with PowerSync?",a:"Yes — this is our exact production stack. PowerSync syncs into a local SQLite database, and Drift wraps that same database with typed queries and reactive `watch()` streams. You define Drift tables that mirror the PowerSync sync schema, and the UI reads through Drift while PowerSync writes flow in underneath. The one caveat: PowerSync writes bypass Drift's streaming updates, so use Drift's `watch()` on the underlying tables to get reactive UI updates when sync data lands."}]},{slug:"powersync-vs-supabase",title:"PowerSync vs Supabase: Offline-First Sync for Flutter",seoTitle:"PowerSync vs Supabase: Flutter Sync Compared",description:"PowerSync vs Supabase: local-first SQLite sync vs a full Postgres backend — how they fit together in a 6M-user offline-first Flutter app.",subjects:["PowerSync","Supabase"],category:"Data & Sync",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`**They are not competitors — they are layers. Supabase is your Postgres backend (auth, database, storage, realtime). PowerSync is a sync engine that mirrors subsets of that Postgres database into on-device SQLite so your Flutter app works fully offline and reconciles conflicts when connectivity returns.**

At iStoria we use **both together**: Supabase as the source of truth in the cloud, PowerSync to keep each device's local Drift/SQLite database in sync. If you need true offline-first with conflict resolution, this is the stack. Supabase alone gives you realtime but not robust offline writes.`,detailedComparison:`## What each one is

**Supabase** is an open-source Firebase alternative: managed Postgres, Auth, Storage, Edge Functions, and Realtime (websockets). It is your server-side backend. Your canonical data lives in Postgres.

**PowerSync** is a sync service that sits between a Postgres database (Supabase or your own) and on-device SQLite. It defines **sync rules** (which rows each user/device should receive), watches the Postgres WAL, and pushes changes to devices; device writes are queued locally and pushed back up with conflict resolution.

They solve different problems and compose cleanly.

## The offline-first gap Supabase alone does not fill

Supabase Realtime delivers changes to connected clients over websockets. That is **online realtime**, not offline-first. If the device loses connectivity, queued writes are your responsibility, and there is no built-in conflict resolution for concurrent edits. You can build it (a writes queue, logical clocks, merge logic) but you are engineering the sync layer yourself.

PowerSync exists precisely to provide that layer: deterministic local-first sync with a conflict-resolution policy and a sync-rules DSL for partitioning data per user.

## The Flutter integration

PowerSync ships a Flutter client (\`powersync\`) that syncs into a local SQLite database — which Drift can wrap. So your architecture becomes:

\`\`\`text
Supabase Postgres  ←→  PowerSync sync service  ←→  on-device SQLite (Drift)  ←→  BLoC/UI
\`\`\`

Reads and writes go to local SQLite (instant, offline-capable). PowerSync reconciles in the background. The UI never blocks on network.

## When you need PowerSync

You need PowerSync (or equivalent) when:
- The app must function fully offline (create, edit, read) and reconcile on reconnect.
- Each user should sync only their partition of a large dataset (sync rules).
- You want deterministic conflict resolution without building it yourself.

You do **not** need PowerSync when the app is online-only or can tolerate simple last-write-wins with your own queue.`,comparisonTable:{headers:["Feature","PowerSync","Supabase"],rows:[["Role","Sync engine (Postgres ↔ SQLite)","Backend (Postgres, Auth, Storage)"],["Offline writes","First-class, queued + synced","Manual (you build the queue)"],["Conflict resolution","Built-in policies","DIY"],["Sync rules / partitioning","Yes (YAML DSL)","No (you filter in queries)"],["Realtime","Via local SQLite watch()","Websocket Realtime (online)"],["Source of truth","Postgres (Supabase or own)","Postgres"],["Conflict cost","Included","Your engineering time"],["Best with","Drift/sqflite on device","Own client (postgrest, realtime)"],["Together?","Yes — recommended","Yes — recommended"]]},codeComparison:`### PowerSync + Supabase + Drift — the offline-first stack

\`\`\`dart
// 1. Supabase backend
final supabase = Supabase.instance.client;

// 2. PowerSync client syncing into local SQLite
final powerSync = PowerSyncDatabase(
  schema: AppSchema(),
  path: 'app.db',
);
await powerSync.initialize();

// 3. connect sync with auth from Supabase
await supabase.auth.signInWithPassword(email, password);
powerSync.connect(async () => await fetchSupabaseToken());

// 4. read/write local — offline-capable, instant
final rows = await powerSync.execute('SELECT * FROM tasks WHERE owner = ?', [userId]);
await powerSync.execute('INSERT INTO tasks (id, title) VALUES (?, ?)', [id, title]);
// PowerSync pushes the insert upstream when online
\`\`\`

### Supabase alone — online realtime, no offline write queue

\`\`\`dart
final supabase = Supabase.instance.client;

// online realtime — breaks when offline
final sub = supabase.from('tasks').stream(primaryKeyKey: ['id']).listen((rows) {
  // update UI
});

// write — fails or is lost if offline unless you queue it yourself
await supabase.from('tasks').insert({'title': title});
\`\`\`

The PowerSync version gives you offline writes, sync rules, and conflict resolution out of the box. The Supabase-only version leaves offline behavior entirely to you.`,whenToChoose:{first:"**Choose PowerSync when:** the app must work offline-first with writes that reconcile on reconnect, you need per-user data partitioning via sync rules, or you want conflict resolution without building it. Pair it with Supabase (or any Postgres) as the backend.",second:"**Choose Supabase (alone) when:** the app is primarily online, realtime updates are sufficient, offline behavior is limited to read-caching, or you are willing to build your own write queue and conflict logic. Most apps start here and add PowerSync when offline writes become a real requirement."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["powersync","drift","offline-first","local-first"],faqs:[{q:"Do I need Supabase if I use PowerSync?",a:"You need a Postgres database as the source of truth. Supabase is the most common choice because PowerSync has first-class Supabase integration, but you can use any Postgres. Supabase also gives you Auth, Storage, and Edge Functions that pair naturally."},{q:"Can I use Supabase Realtime instead of PowerSync for offline?",a:"No — Supabase Realtime is an online websocket stream. It does not queue offline writes or resolve conflicts. If you need offline-first writes, you need a sync layer like PowerSync (or you build one yourself)."},{q:"How does PowerSync handle conflicts?",a:"PowerSync applies a deterministic conflict resolution policy on the server side when concurrent writes reconcile. You define sync rules in YAML to control which rows each client receives. For app-level merge semantics (e.g. field-level merge), you handle that in your write logic or Postgres triggers."},{q:"What is the latency for a local write to reach the server with PowerSync?",a:"On a healthy connection, a local write typically syncs upstream within seconds — PowerSync queues the change and pushes it on the next sync cycle. The key point is that the UI never waits: the write is committed locally and is immediately visible to the user. If the device is offline, the change sits in the local upload queue and reconciles automatically when connectivity returns. You design the UX around 'write is instant, sync is eventual' — which is the entire premise of local-first."}]},{slug:"flutter-vs-react-native",title:"Flutter vs React Native: What a 6M-User App Team Chose",seoTitle:"Flutter vs React Native: Cross-Platform Compared",description:"Flutter vs React Native: rendering, performance, talent, ecosystem, and long-term maintenance — from a senior mobile engineer leading a 6M-user Flutter app.",subjects:["Flutter","React Native"],category:"Cross-Platform",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`**For a new cross-platform app in 2026, I would choose Flutter.** It compiles to native ARM code with its own rendering engine (Skia/Impeller), delivers consistent 60-120fps UI across platforms without bridging native widgets, and has a single language (Dart) with a strong type system and tooling. React Native (with the New Architecture / Fabric / TurboModules) has closed the gap, but the JavaScript bridge tax, the JSI complexity, and the fragmentation across native modules still make Flutter the more predictable bet for a team that wants one codebase to just work.

I lead a 6M-user, 60+ module Flutter app and the consistency and velocity are why we would not switch. If your team is already deeply invested in React/TypeScript, RN is viable — but greenfield, Flutter wins.`,detailedComparison:`## Rendering model

Flutter paints every pixel itself using its own engine (Skia, now Impeller for iOS/Android). There are no platform views in the default path — the UI is identical pixel-for-pixel across iOS and Android. This means no "this component looks different on Android" issues and full control over layout.

React Native renders to **actual native widgets** (UIView / androidx views). That gives a more "native feel" per platform but introduces inconsistency: a component behaves differently on iOS vs Android, and updates to the OS can change rendering. The New Architecture (Fabric) improves this but does not eliminate the fundamental difference.

## Performance

Flutter's compiled-to-ARM Dart and own compositor give predictable, smooth performance — especially scrolling and animations — without JS-native marshalling. Impeller on iOS has eliminated most jank reports.

React Native with the New Architecture and Hermes is much faster than the old bridge model, but the JS thread still exists and communication with native modules still has overhead. For UI-heavy apps with lots of lists/animations, Flutter has a measurable edge; for apps that are mostly screens of native components, the difference shrinks.

## Language and DX

Dart is a strongly-typed, null-safe, JIT-and-AOT language purpose-built for UI. Sound null safety, excellent tooling (Dart analyzer, DevTools), and a coherent single language across the app. The hot reload is best-in-class.

JavaScript/TypeScript has a larger talent pool and richer ecosystem, but RN development means dealing with native build tooling (Xcode/Gradle), bridging native modules in two languages, and a more fragmented package ecosystem (many abandoned native modules). TypeScript's type safety is strong, but the JS runtime and native interop add complexity.

## Ecosystem and talent

React Native has a larger community and more third-party packages (npm), and finding JS/TS developers is easier. Flutter's pub.dev ecosystem is mature for UI and mobile-specific needs and growing fast, and Dart is easy to ramp up for engineers coming from Java/Kotlin/Swift.

For a team that already knows React, RN is the faster onboarding path. For a team starting fresh, Dart+Flutter is a cleaner, more cohesive stack.

## Maintenance and long-term cost

Flutter's single-rendering-engine model means fewer platform-specific bugs. RN's reliance on native modules means you inherit maintenance of those modules — when a package stops supporting a new RN version, you fork or rewrite. Over a multi-year app lifecycle, Flutter's lower surface area for platform-specific breakage is a real cost advantage.`,comparisonTable:{headers:["Feature","Flutter","React Native"],rows:[["Language","Dart (sound null-safe)","JS / TypeScript"],["Rendering","Own engine (Impeller/Skia)","Native widgets"],["UI consistency","Pixel-identical cross-platform","Per-platform native look"],["Performance","Excellent (compiled ARM)","Good (New Arch + Hermes)"],["JS bridge","None","JSI (faster than old bridge)"],["Hot reload","Best-in-class","Fast (Fast Refresh)"],["Talent pool","Growing","Large (JS/TS devs)"],["Native modules","Platform channels / FFI","Native modules (2 languages)"],["Ecosystem maturity","Strong (pub.dev)","Larger (npm), more churn"],["Best for","UI-heavy, consistent cross-platform","Teams invested in React/TS"]]},codeComparison:`### A stateful counter widget — Flutter

\`\`\`dart
class CounterPage extends StatefulWidget {
  @override
  State<CounterPage> createState() => _CounterPageState();
}

class _CounterPageState extends State<CounterPage> {
  int _count = 0;
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('$_count', style: TextStyle(fontSize: 48))),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => _count++),
        child: Icon(Icons.add),
      ),
    );
  }
}
\`\`\`

### A stateful counter component — React Native

\`\`\`tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export function CounterPage() {
  const [count, setCount] = useState(0);
  return (
    <View style={styles.center}>
      <Text style={styles.count}>{count}</Text>
      <TouchableOpacity onPress={() => setCount(c => c + 1)}>
        <Text>+1</Text>
      </TouchableOpacity>
    </View>
  );
}
\`\`\`

Both are concise. Flutter's widget tree is more explicit and typed; RN's JSX is familiar to React devs. The difference shows at scale: Flutter's single-language, single-engine model has fewer moving parts to break across platforms.`,whenToChoose:{first:"**Choose Flutter when:** you want one codebase with pixel-consistent UI, predictable performance without a JS bridge, a single typed language, lower long-term platform-specific maintenance, or you are greenfield. This is my production choice and the bet I would make again.",second:"**Choose React Native when:** your team is already strong in React/TypeScript, you need to share code with an existing React web app (React Native Web), you require deep integration with platform-native UI feel, or hiring JS developers is a priority. Viable, especially with the New Architecture."},relatedArticles:["managing-large-flutter-codebases","flutter-build-flavors-guide"],relatedGlossary:["modular-architecture","reactive-programming"],faqs:[{q:"Is Flutter going to be killed by Google?",a:"No credible sign of that. Flutter is actively developed, has a large installed base (Google's own apps, BMW, Alibaba, etc.), and Google's investment in Dart and Impeller is ongoing. This concern is recycled FUD, not a real risk."},{q:"Does React Native feel more native than Flutter?",a:"RN uses actual native widgets so it inherits platform look-and-feel by default. Flutter renders its own UI, which is identical across platforms and can be styled to match each platform's guidelines (Material/Cupertino). 'Feel' is subjective; Flutter's consistency and performance are objective."},{q:"Which is faster to ship?",a:"Depends on your team. If you know React, RN onboards faster. Greenfield with no prior investment, Flutter's hot reload, single language, and consistent rendering typically ship faster because you debug fewer platform-specific issues."}]},{slug:"flutter-vs-kotlin-multiplatform",title:"Flutter vs Kotlin Multiplatform: 2026 Cross-Platform Choice",seoTitle:"Flutter vs Kotlin Multiplatform: Compared",description:"Flutter vs Kotlin Multiplatform: shared UI vs shared logic, native interop, and when KMP's business-logic-only model beats Flutter's full UI sharing.",subjects:["Flutter","Kotlin Multiplatform"],category:"Cross-Platform",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`**Choose Flutter if you want to share the entire UI across platforms. Choose Kotlin Multiplatform (KMP) if you want to share business logic, data, and networking while keeping fully native UIs per platform.** KMP (especially with Compose Multiplatform sharing UI to iOS/Android/desktop) is closing the gap, but the mature, battle-tested choice for "one UI, all platforms" remains Flutter.

For a consumer app where cross-platform UI consistency and velocity matter most, I would still pick Flutter — as we did at iStoria. For a team with strong native iOS and Android expertise who want to deduplicate networking, persistence, and domain logic but keep hand-tuned native UIs, KMP is excellent.`,detailedComparison:`## What each shares

Flutter shares **everything**: UI, state, logic, navigation — one Dart codebase renders to all platforms via Flutter's engine. You get one UI.

KMP shares **logic**: viewmodels, repositories, networking, database (SQLDelight), domain models — written once in Kotlin, compiled to JVM and native iOS frameworks. The **UI is written separately** per platform (Compose on Android, SwiftUI on iOS), unless you use Compose Multiplatform which brings Compose to iOS (still maturing).

This is the fundamental architectural difference and it drives every other trade-off.

## UI consistency vs native feel

Flutter: identical UI across platforms by design. One design system, one set of widgets, one set of bugs. Great for design-driven consumer apps.

KMP: native UI per platform. iOS users get SwiftUI, Android users get Compose. Each platform feels 100% native, but you maintain two UI codebases. Compose Multiplatform reduces this but is newer and less mature than Flutter on iOS.

## Performance and footprint

Flutter ships its own engine (~4-5MB app size increase) and renders everything itself. Performance is excellent and consistent.

KMP compiles Kotlin to native iOS binaries (via Kotlin/Native). There is no runtime engine — logic runs natively. The UI uses platform-native rendering, so there is no rendering overhead. App size impact is smaller than Flutter's. For pure logic sharing, KMP has a performance and footprint edge; for UI sharing, Flutter is more mature.

## Ecosystem and interop

KMP's superpower is **seamless native interop**: Kotlin code calls Swift/Objective-C and Java/Kotlin APIs directly, and vice versa. This makes it ideal for **incremental adoption** in an existing native app — you can share one module (say, networking) and keep the rest native. Flutter's platform channels can call native code but the interop is more ceremonial and less tight.

## Talent and team structure

Flutter needs Dart engineers (or mobile engineers willing to learn Dart — the ramp is short). KMP needs Kotlin engineers comfortable with both Android (Compose) and iOS (SwiftUI), plus Kotlin/Native interop. A team of senior native iOS + Android engineers who already write Kotlin is the ideal KMP adopter; a team that wants maximum sharing with minimum platform-specific expertise should pick Flutter.`,comparisonTable:{headers:["Feature","Flutter","Kotlin Multiplatform"],rows:[["Shares","UI + logic (everything)","Logic (UI native or Compose MP)"],["Language","Dart","Kotlin"],["UI on iOS","Flutter engine","SwiftUI (or Compose iOS)"],["UI on Android","Flutter engine","Jetpack Compose"],["Native interop","Platform channels / FFI","Direct (Kotlin ↔ Swift/ObjC)"],["App size impact","~4-5MB engine","Smaller (no runtime engine)"],["Incremental adoption","All-or-nothing per screen","Module-by-module"],["UI maturity on iOS","Excellent","Compose MP maturing"],["Best for","Cross-platform UI sharing","Shared logic, native UI"]]},codeComparison:`### Shared networking — Kotlin Multiplatform (common module)

\`\`\`kotlin
// commonMain — shared across iOS and Android
class UserRepository(private val api: HttpClient) {
    suspend fun fetchUser(id: String): User {
        return api.get("/users/$id").body()
    }
}

// androidMain — Compose UI
@Composable
fun UserScreen(vm: UserViewModel) {
    val user by vm.user.collectAsState()
    Text(user.name)
}

// iosMain — SwiftUI consumes the shared framework
// let repo = UserRepository(api: httpClient)
// let user = try await repo.fetchUser(id: "123")
\`\`\`

### Shared networking + UI — Flutter

\`\`\`dart
// one codebase — logic AND UI shared
class UserRepository {
  final dio = Dio();
  Future<User> fetchUser(String id) async {
    final r = await dio.get('/users/$id');
    return User.fromJson(r.data);
  }
}

// same language, same UI on iOS and Android
Consumer(builder: (_, ref, __) {
  final user = ref.watch(userProvider);
  return Text(user.name);
});
\`\`\`

Flutter shares the UI too; KMP shares the repository but you write \`UserScreen\` twice (Compose + SwiftUI) unless you adopt Compose Multiplatform.`,whenToChoose:{first:"**Choose Flutter when:** cross-platform UI consistency and velocity are the priority, you want one codebase for UI + logic, your team prefers a single language, or you are building a consumer app where design consistency matters. The default for most new cross-platform apps.",second:"**Choose Kotlin Multiplatform when:** you have strong native iOS and Android teams who want to keep fully native UIs, you want to deduplicate business logic/data/networking only, you are incrementally introducing sharing into an existing native app, or native interop and footprint are critical. Excellent for engineering-led teams."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["modular-architecture","repository-pattern"],faqs:[{q:"Is Compose Multiplatform ready to replace Flutter?",a:"Not yet for production iOS in the way Flutter is. Compose Multiplatform on iOS has improved rapidly but is less mature than Flutter's iOS story. For sharing logic now and UI later, KMP is a safe bet; for UI sharing today, Flutter is more proven."},{q:"Can I adopt KMP incrementally?",a:"Yes — this is one of KMP's biggest strengths. You can share a single module (e.g. networking or a data layer) in an existing native iOS+Android app and keep everything else native. Flutter is more all-or-nothing per screen."},{q:"Which has better performance?",a:"KMP compiles to native code with no runtime engine, so shared logic has minimal overhead and the UI uses platform-native rendering. Flutter adds its own engine (~4-5MB) but renders consistently. For pure logic, KMP; for UI consistency and smoothness, Flutter is very competitive."}]},{slug:"clean-architecture-vs-mvvm",title:"Clean Architecture vs MVVM in Flutter: Which Scales?",seoTitle:"Clean Architecture vs MVVM: Flutter Architecture Compared",description:"Clean Architecture vs MVVM for Flutter: layering, testability, boilerplate, and which scales at 60+ modules — from a production squad lead.",subjects:["Clean Architecture","MVVM"],category:"Architecture",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`**Use Clean Architecture (layered: presentation → domain → data) for long-lived apps with 3+ engineers and complex business rules. Use MVVM (ViewModel + View, thinner layers) for apps where the UI-state mapping is the main complexity and you want less ceremony.** They are not mutually exclusive — MVVM is often the presentation layer *inside* a Clean Architecture app.

In our 60+ module Flutter codebase we run a layered Clean Architecture with BLoC/Cubit as the presentation-layer ViewModel equivalent. The layering earns its keep when a feature's business rules outgrow its UI, and when you want domain + data layers fully unit-testable without Flutter bindings.`,detailedComparison:`## The layering difference

**Clean Architecture** (Uncle Bob's, adapted) separates three layers with strict dependency rules:
- **Presentation** — widgets + BLoC/Cubit/ViewModel. Depends on domain.
- **Domain** — entities, use cases (interactors), repository interfaces. Pure Dart, no Flutter. Depends on nothing.
- **Data** — repository implementations, data sources (API, DB), DTOs. Depends on domain.

Dependencies point inward: presentation → domain ← data. The domain layer knows nothing about Flutter, databases, or HTTP.

**MVVM** is lighter: a **ViewModel** holds UI state and exposes commands; the **View** (widget) binds to it. There is no prescribed data/domain split — the ViewModel often calls repositories or services directly. It is presentation-pattern-first.

## Where they overlap

Most well-structured Flutter apps are **both**: Clean Architecture for the layering, with MVVM (a ViewModel/BLoC) as the presentation component. The real choice is how many layers you formalize, not MVVM-vs-Clean as opposites.

## Testability

Clean Architecture's killer feature: the **domain layer is pure Dart**. Use cases and repository contracts are unit-tested in milliseconds with no \`WidgetTester\`, no Flutter binding, no mocking the widget tree. For regression-heavy teams, this is gold.

MVVM ViewModels are testable too, but they typically sit closer to data sources and may pull in Flutter types (\`BuildContext\`-free, but still). The isolation is less strict.

## Boilerplate and velocity

Clean Architecture asks for more files: entity, repository contract, repository impl, use case, DTO, mapper, bloc, states, events. For a CRUD screen this is overhead. For a feature with real business rules (pricing, permissions, sync conflict resolution), that structure is what keeps the codebase navigable at 60+ modules.

MVVM is leaner: a ViewModel + View + a repository call. Faster to start, easier to reason about for small features, but can drift into fat ViewModels if business logic accumulates.

## A pragmatic hybrid

The convention that works for us: formal Clean Architecture for **feature modules with non-trivial business rules** (checkout, sync, auth, content licensing); lighter MVVM-with-repository for **simple CRUD features** (settings, profile editing). Not every screen needs three layers — match the ceremony to the complexity.`,comparisonTable:{headers:["Feature","Clean Architecture","MVVM"],rows:[["Layers","3 (presentation/domain/data)","2 (View/ViewModel)"],["Domain purity","Pure Dart, no Flutter","ViewModel may touch Flutter"],["Use cases","Explicit interactors","Logic in ViewModel"],["Repository contracts","In domain, impl in data","Often direct in ViewModel"],["Testability","Domain fully isolated","Good, less isolated"],["Boilerplate","High","Low-moderate"],["Learning curve","Steep","Moderate"],["Best for","Complex, long-lived apps","UI-state-centric apps"],["Flutter fit","BLoC as presentation layer","BLoC/Provider as ViewModel"]]},codeComparison:`### Clean Architecture — use case + repository contract

\`\`\`dart
// domain — pure Dart, no Flutter
class CheckoutOrder {
  final OrderRepo repo;
  CheckoutOrder(this.repo);
  Future<Either<Failure, OrderId>> call(Cart cart) => repo.submit(cart);
}

abstract class OrderRepo {
  Future<Either<Failure, OrderId>> submit(Cart cart);
}

// data — implementation
class OrderRepoImpl implements OrderRepo {
  final Dio dio;
  OrderRepoImpl(this.dio);
  Future<Either<Failure, OrderId>> submit(Cart cart) async {
    // map to DTO, call API, map back
  }
}

// presentation — BLoC calls the use case
class CheckoutBloc extends Bloc<CheckoutEvent, CheckoutState> {
  CheckoutBloc(this.checkout) : super(...) {
    on<SubmitPressed>((e, emit) async {
      final result = await checkout(e.cart);
      result.fold((f) => emit(Error(f)), (id) => emit(Success(id)));
    });
  }
  final CheckoutOrder checkout;
}
\`\`\`

### MVVM — ViewModel calls repository directly

\`\`\`dart
class CheckoutViewModel extends Cubit<CheckoutState> {
  CheckoutViewModel(this.repo) : super(...);
  final OrderRepo repo;
  Future<void> submit(Cart cart) async {
    final result = await repo.submit(cart);
    result.fold((f) => emit(Error(f)), (id) => emit(Success(id)));
  }
}
\`\`\`

The Clean Architecture version is more files but the domain layer is pure Dart and unit-testable in isolation. The MVVM version is leaner but the business logic lives one layer up.`,whenToChoose:{first:"**Choose Clean Architecture when:** the app has complex, long-lived business rules, you need the domain layer fully unit-testable without Flutter, you have 3+ engineers and 10+ feature modules, or the same domain logic must serve multiple presentation surfaces (app, web, CLI). The layering pays off at scale.",second:"**Choose MVVM when:** the app's complexity is mostly UI-state mapping, features are CRUD-shaped, the team is small, or velocity matters more than long-term layering. You can always promote a fat ViewModel into use cases when business logic accumulates."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["clean-architecture","repository-pattern","either-failure-pattern","bloc"],faqs:[{q:"Can I use MVVM inside Clean Architecture?",a:"Yes — most well-structured Flutter apps do exactly this. Clean Architecture defines the layers; MVVM (a BLoC/Cubit acting as ViewModel) is the presentation-layer component. They are not competing patterns."},{q:"Is Clean Architecture overkill for small apps?",a:"Often yes. For a 5-screen CRUD app, three formal layers is ceremony. Start lighter (MVVM + repository) and introduce use cases and domain entities only where business logic justifies them."},{q:"Does Clean Architecture hurt performance?",a:"No. The layers are compile-time abstractions with no runtime cost. Indirection through interfaces is trivially cheap. The cost is in developer ceremony and file count, not performance."}]},{slug:"offline-first-vs-local-first",title:"Offline-First vs Local-First in Flutter: The Sync Architecture Split",seoTitle:"Offline-First vs Local-First in Flutter: Who Owns the Data?",description:"Offline-first vs local-first in Flutter: who owns the data, how reads and writes flow, and Drift + PowerSync repository code for each — from a 6M-user app.",subjects:["Offline-First","Local-First"],category:"Architecture",date:"2026-08-10",dateModified:"2026-12-08",quickAnswer:`**Offline-first** means the app keeps working without a network: it reads from a local cache first, queues writes made offline, and syncs when it can — but the **server is still the source of truth** and the local store is a copy you can rebuild. **Local-first** means the **on-device database is the source of truth**: every read and write hits local SQLite, and sync is background reconciliation with the server as a peer. Every local-first app is offline-first; most offline-first apps are not local-first.

At iStoria (6M+ learners) we choose the model **per data type**, not per app. The story catalog is **offline-first**: server-authoritative content cached on the device. Each learner's own progress — streaks, completed chapters, stage progress — is **local-first**: it lives in a Drift/SQLite database on the device and PowerSync reconciles it in the background, so the UI never blocks on the network.`,detailedComparison:`## The source-of-truth question

This is the core difference and it propagates everywhere.

**Offline-first**: the server database is authoritative. The app reads from a local cache first so it never blocks on a round-trip, refreshes that cache from the network in the background, and queues writes made offline to replay on reconnect. If the cache is wiped, the app rebuilds it from the server. On conflict, the server usually wins (last-write-wins or app-specific merge).

**Local-first**: the local database is authoritative. Every read and write hits local SQLite instantly. A sync engine (PowerSync, ElectricSQL, CRDT libraries) reconciles changes in the background. The app is fully functional with zero connectivity, and conflict resolution is part of the sync layer, not bolted on.

## Implications for the data layer

Offline-first typically means: a repository that serves reads from the cache and refreshes it from the network (stale-while-revalidate), plus a write queue (often hand-rolled) for offline mutations. State management must handle "optimistic vs confirmed" states.

Local-first means: the repository reads/writes local SQLite unconditionally. A separate sync subsystem watches for connectivity and runs reconciliation. The repository does not know or care about the network — that is the sync engine's job. This is a cleaner separation and is exactly what PowerSync provides.

## Conflict resolution

Offline-first apps usually punt: last-write-wins on the server, or a manual merge screen for known conflict cases. This breaks under real concurrent edits.

Local-first architectures bake conflict resolution into the sync layer. PowerSync applies server-side deterministic resolution; CRDT-based libraries (Yjs, Automerge) do field-level merges. The architecture forces you to think about merges upfront, which is the only honest way to handle distributed writes.

## Complexity and cost

Local-first is more architectural investment: sync rules, conflict policy, schema that supports syncing (timestamps, soft deletes, client IDs). Offline-first is easier to start with but accumulates merge debt as the app grows.

## You can mix them: pick per data type

The choice is not app-wide. At iStoria, story content is published by the server and only read on the device, so it is offline-first: cached locally, refreshed in the background, and safe to wipe and re-download. Learner progress is written on the device many times a day, often offline, so it is local-first: Drift tables are the source of truth and PowerSync uploads and reconciles them. Splitting by data type keeps the sync surface (sync rules, conflict policy, schema changes) limited to the data that actually needs it. The production details are in the [offline-first case study](/case-studies/offline-first-sync/), and the step-by-step Flutter design is in the [offline-first architecture guide](/flutter/guides/offline-first-guide/).

## Which to choose

Choose local-first when the app must be **fully usable offline with writes** (field apps, note-taking, collaborative tools, content creation). Choose offline-first when offline is a **read-only degradation** (news apps, dashboards) or when writes are rare and server-authoritative.`,comparisonTable:{headers:["Feature","Offline-First","Local-First"],rows:[["Source of truth","Cloud / server","On-device database"],["Reads","Local cache first, refreshed from network","Local SQLite only (instant)"],["Writes","To server (queued if offline)","To local (synced later)"],["Offline writes","Queued, replayed","First-class, immediate"],["Conflict resolution","Usually LWW or manual","Built into sync layer"],["Network dependency for UX","Moderate","Minimal"],["Architecture complexity","Lower to start","Higher upfront"],["Sync engine","Often hand-rolled","PowerSync / CRDT / ElectricSQL"],["Best for","Read-heavy, server-authoritative","Collaborative, write-heavy, field apps"],["Example at iStoria","Story catalog (server-published content)","Learner progress, streaks, chapters"]]},codeComparison:`### Offline-first repository — cache first, server stays authoritative

\`\`\`dart
class StoryRepo {
  final Dio dio;
  final StoryCache cache; // local Drift table used as a cache

  // read — emit the cached copy instantly, then refresh from the server
  Stream<Story> watch(String id) async* {
    final cached = await cache.get(id);
    if (cached != null) yield cached; // instant, works offline
    try {
      final r = await dio.get('/stories/$id');
      final fresh = Story.fromJson(r.data);
      await cache.put(id, fresh); // the server copy wins
      yield fresh;
    } on DioException {
      // offline: keep showing the cached copy
    }
  }

  // write — only done once the server accepts it; queued if offline
  Future<void> bookmark(String id) =>
      writeQueue.enqueue(() => dio.post('/bookmarks', data: {'id': id}));
}
\`\`\`

### Local-first repository — local SQLite is authoritative, PowerSync syncs

\`\`\`dart
class ProgressRepo {
  final PowerSyncDatabase db;

  // read local — always instant, always works offline
  Stream<List<ChapterProgress>> watch(String userId) => db
      .watch('SELECT * FROM chapter_progress WHERE user_id = ?',
          parameters: [userId])
      .map((rows) => rows.map(ChapterProgress.fromRow).toList());

  // write local — done immediately; PowerSync uploads and reconciles later
  Future<void> completeChapter(String userId, String chapterId) => db.execute(
        'INSERT INTO chapter_progress (id, user_id, chapter_id, completed_at) '
        'VALUES (uuid(), ?, ?, ?)',
        [userId, chapterId, DateTime.now().toUtc().toIso8601String()],
      );
}
// sync runs in the background; the repo never touches the network
\`\`\`

The offline-first repo juggles cache vs network and owns a write queue. The local-first repo only talks to SQLite because the sync engine owns the network — simpler call sites, more upfront design in the sync layer.`,whenToChoose:{first:"**Choose offline-first when:** offline is primarily a read-caching concern, writes are server-authoritative and infrequent, the app degrades acceptably without connectivity, or you want a simpler initial architecture. News, dashboards, and admin tools fit here.",second:"**Choose local-first when:** the app must be fully functional offline including writes, you have concurrent edits that need real conflict resolution, or the UX cannot tolerate network latency on the read/write path. Note-taking, field/data-collection, and collaborative apps demand this. It is more upfront investment but the only honest architecture for write-heavy offline apps."},relatedArticles:["managing-large-flutter-codebases","offline-first-vs-local-first"],relatedGlossary:["offline-first","local-first","powersync","drift"],faqs:[{q:"Is my Flutter app offline-first or local-first?",a:"Look at when a write counts as done. If it is only done once the server accepts it, and the local copy is a cache you could rebuild from the API, you are offline-first. If it is done the moment it lands in the local database and the server is reconciled later, you are local-first. Most production apps are a mix, so answer it per data type, not for the whole app."},{q:"Do I need PowerSync for local-first?",a:"Not necessarily — you can use ElectricSQL, a CRDT library, or your own sync layer. PowerSync is a strong choice for Flutter + Postgres because it handles sync rules and conflict resolution and integrates with Drift/SQLite. The point is you need *a* sync engine; local-first without one is just an offline cache."},{q:"Is local-first harder to build?",a:"Yes, upfront. You must design schema for sync (timestamps, client IDs, soft deletes), define sync rules/partitioning, and pick a conflict policy. The payoff is that the read/write path becomes simpler and the app works unconditionally offline. For write-heavy offline apps, it is the right trade."}]},{slug:"fastlane-vs-codemagic",title:"Fastlane vs Codemagic: Flutter Release Automation",seoTitle:"Fastlane vs Codemagic: Flutter CI/CD Compared",description:"Fastlane vs Codemagic for Flutter: local release automation vs managed CI — what a GitHub-Actions-native team picked and why.",subjects:["Fastlane","Codemagic"],category:"CI/CD",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`**Use Fastlane when you want release automation that runs anywhere (your Mac, GitHub Actions, any CI) and stays under your version control as Ruby files. Use Codemagic when you want a managed CI that handles iOS signing, Flutter builds, and store publishing without you managing machines or signing identities.**

At iStoria we standardized on **GitHub Actions + Fastlane** because we already live in GitHub, need fine-grained control over the pipeline, and want the release logic in the repo as code. Codemagic is excellent for teams that want to avoid iOS-signing hell and Mac infrastructure entirely — but you pay in vendor lock-in and per-build cost.`,detailedComparison:`## What each is

**Fastlane** is a Ruby-based automation toolchain (lanes) for mobile release tasks: building, signing, screenshot generation, metadata management, and App Store / Play Store upload. You define \`Fastfile\` lanes in your repo and run them anywhere Ruby runs — local Mac, GitHub Actions macos-latest, any CI.

**Codemagic** is a managed CI/CD service purpose-built for mobile (and Flutter in particular). You configure builds in a \`codemagic.yaml\` or via UI, and Codemagic provides the Mac hardware, manages iOS code signing, runs Flutter builds, and publishes to stores.

## Portability vs managed convenience

Fastlane is **portable**: the same \`Fastfile\` runs on your laptop and in GitHub Actions. The release logic lives in your repo and is reviewable in PRs. You bring the infrastructure (a Mac, CI runners).

Codemagic is **managed**: they provide Mac hardware, handle provisioning profiles and signing certificates, and integrate store publishing. You do not manage machines or signing identities — but you are locked to their platform and pricing model.

## iOS signing — the real pain

iOS code signing is the single biggest reason teams pick Codemagic. Managing signing identities, provisioning profiles, and App Store Connect API keys across CI is genuinely painful. Codemagic abstracts this. Fastlane's \`match\` (with a private git repo or cloud storage for certificates) solves it too, but you set it up and maintain it.

If you have already solved signing with Fastlane match, there is little reason to move to Codemagic. If you have not and want to avoid the rabbit hole, Codemagic is attractive.

## Cost model

Fastlane is free; you pay for the infrastructure it runs on (your Mac, or GitHub Actions macOS minutes — which are expensive, ~10x Linux minutes). Codemagic charges per build minute (Mac plans are pricier). For a team already on GitHub Actions, Fastlane reuses existing CI budget; Codemagic is a separate line item.

## Control and customization

Fastlane lanes are arbitrary Ruby — full programmatic control, integrate any tool, run any shell command. Codemagic yaml is powerful but constrained to what the platform exposes. For elaborate release governance (the kind we enforce — branch protection, flavor-aware builds, staged rollouts), Fastlane-as-code in the repo wins.`,comparisonTable:{headers:["Feature","Fastlane","Codemagic"],rows:[["Type","Automation toolchain (Ruby)","Managed CI/CD service"],["Runs where","Any Mac / CI runner","Codemagic cloud (managed Mac)"],["iOS signing","match (you manage certs)","Fully managed"],["Config","Fastfile (Ruby, in repo)","codemagic.yaml / UI"],["Portability","High — any CI","Locked to Codemagic"],["Cost","Free + your infra","Per-build-minute pricing"],["Flutter integration","Via Flutter CLI in lanes","First-class"],["Store publishing","deliver / supply lanes","Built-in steps"],["Customization","Full (arbitrary Ruby)","Platform-constrained"]]},codeComparison:`### Fastlane lane — Flutter build + upload (runs in GitHub Actions)

\`\`\`ruby
# Fastfile
default_platform(:ios)

lane :beta do
  sh("flutter build ipa --flavor production --release")
  upload_to_testflight(
    ipa: "build/ios/ipa/production.ipa",
    skip_waiting_for_build_processing: true,
  )
end

# GitHub Actions step
# - run: bundle exec fastlane beta
\`\`\`

### Codemagic — codemagic.yaml (managed)

\`\`\`yaml
workflows:
  flutter-ios:
    name: Flutter iOS Beta
    environment:
      flutter: stable
      ios_signing:
        distribution_type: app_store
        bundle_identifier: com.istoria.app
    scripts:
      - flutter build ipa --flavor production --release
    artifacts:
      - build/ios/ipa/*.ipa
    publishing:
      app_store_connect:
        api_key: $APP_STORE_KEY
        submit_to_testflight: true
\`\`\`

Fastlane's lane is portable Ruby that runs anywhere; Codemagic's yaml is platform-specific but handles signing and hardware for you.`,whenToChoose:{first:"**Choose Fastlane when:** you want release logic as reviewable code in your repo, you already have CI infrastructure (GitHub Actions, Mac runners), you need elaborate custom release governance, or you want to avoid vendor lock-in. Pair it with match for signing.",second:"**Choose Codemagic when:** you want to offload iOS signing and Mac infrastructure entirely, you value a managed Flutter-first experience, your team is small and does not want to maintain CI machinery, or you are willing to pay per-build for convenience."},relatedArticles:["flutter-build-flavors-guide","github-actions-branch-protection-guardrails"],relatedGlossary:["build-flavors","trunk-based-development"],faqs:[{q:"Can I use Fastlane inside Codemagic?",a:"Yes — Codemagic can run Fastlane lanes in its build scripts, so you can combine Codemagic's managed signing/hardware with your existing Fastfile. Common when teams migrate incrementally."},{q:"Is GitHub Actions replacing both?",a:"GitHub Actions with macos runners + Fastlane is what we run, and it can fully replace Codemagic for Flutter. You still manage iOS signing (via match). The trade-off is macOS minute cost and signing setup vs Codemagic's managed convenience."},{q:"Which is cheaper for a small team?",a:"If you already pay for GitHub Actions, Fastlane reuses that budget (watch macOS minute costs). Codemagic has a free tier but scales to paid Mac plans. For sporadic releases, Codemagic's free tier may win; for high build volume, owned CI + Fastlane is usually cheaper."},{q:"How do I handle Flutter flavors with each tool?",a:"Both handle flavors, but the setup differs. Fastlane lanes receive parameters — `lane :beta do |options|` — so you parameterize the flavor, scheme, and output path per lane invocation and call the right one from CI. Codemagic declares flavors in its environment config and yaml scripts, which is more declarative but less flexible if your release matrix is complex. In our multi-flavor production setup (dev, staging, production), Fastlane's parameterized lanes give us one `Fastfile` that handles every variant, which is cleaner than maintaining parallel Codemagic workflow definitions."}]},{slug:"github-actions-vs-codemagic",title:"GitHub Actions vs Codemagic for Flutter CI/CD",seoTitle:"GitHub Actions vs Codemagic: Flutter CI Compared",description:"GitHub Actions vs Codemagic for Flutter: cost, iOS signing, control, and why a 6M-user app team standardized on GitHub Actions + Fastlane.",subjects:["GitHub Actions","Codemagic"],category:"CI/CD",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`**Use GitHub Actions if your code and review process already live in GitHub — the CI belongs next to the PRs. Use Codemagic if you want managed Mac infrastructure and iOS signing without the setup.** For a GitHub-native team, GitHub Actions (with macos runners + Fastlane) gives tighter PR integration, branch protection, and release governance than a separate CI vendor.

We run GitHub Actions end-to-end at iStoria — including iOS builds on macos runners with Fastlane. The only reason to look at Codemagic is if iOS signing pain or Mac runner cost becomes unbearable.`,detailedComparison:`## Integration with your workflow

GitHub Actions runs **in the repo**: workflows are \`.github/workflows/*.yml\`, reviewed in PRs, triggered by pushes/PRs/issues/releases. Status checks feed branch protection directly. This tight loop is the main reason GitHub-native teams stay there.

Codemagic is an **external service**: you connect a repo, configure builds in its UI or a \`codemagic.yaml\`, and results report back via commit status. It works, but the configuration lives partly outside GitHub and the PR integration is less native.

## Ecosystem and extensibility

GitHub Actions has the **largest CI ecosystem on earth** — the marketplace has thousands of actions for caching, linting, deployments, Slack notifications, you name it. You compose them in yaml. Codemagic has purpose-built steps for mobile but a smaller ecosystem for everything else.

For a team that automates more than just builds — PR hygiene bots, stale branch cleanup, Jira sync, AI review summaries (all of which we run) — GitHub Actions is the only realistic foundation. Codemagic is mobile-CI-shaped.

## Cost

GitHub Actions: free minutes for public repos; for private repos, macOS minutes are ~10x Linux minutes and are the expensive part of Flutter iOS builds. Self-hosted mac runners cut this.

Codemagic: per-build pricing, with Mac plans being pricier. Predictable but a separate budget line. For high build volume, owned GitHub Actions runners can be cheaper; for low volume, Codemagic's free/cheap tier may win.

## iOS signing

This is Codemagic's strongest card — fully managed signing. GitHub Actions requires you to manage certs (via Fastlane match, App Store Connect API keys, encrypted secrets). It is solved but requires setup and maintenance. If your team has no one who wants to own signing, Codemagic removes that burden.

## Caching and build speed

Both platforms support caching, but the mechanics differ. GitHub Actions uses \`actions/cache\` to persist \`~/.pub-cache\`, Gradle caches, and Pods directories between runs — you wire this yourself in the workflow yaml. Codemagic caches Flutter, Gradle, and CocoaPods automatically with less configuration. In practice, once you set up caching in GitHub Actions (a one-time ~20 lines of yaml), build times are comparable. The bigger speed lever is splitting your pipeline: run \`flutter test\` on Linux runners (cheap, fast) and reserve macOS runners for the iOS archive step only. Codemagic forces Mac pricing for the whole pipeline, which makes it less cost-efficient for test-heavy workflows.`,comparisonTable:{headers:["Feature","GitHub Actions","Codemagic"],rows:[["Hosting","GitHub (repo-native)","External managed service"],["Config",".github/workflows/*.yml","codemagic.yaml / UI"],["PR integration","Native (checks, branch protection)","Via commit status"],["Ecosystem","Massive (marketplace)","Mobile-focused"],["Beyond mobile CI","Full general-purpose CI","Mobile-CI-focused"],["iOS signing","DIY (match + secrets)","Fully managed"],["Mac runner cost","High (macOS minutes)","Per-build pricing"],["Self-hosted runners","Yes","No"],["Best for","GitHub-native teams, broad automation","Signing-averse mobile teams"]]},codeComparison:`### Flutter iOS beta — GitHub Actions + Fastlane

\`\`\`yaml
# .github/workflows/beta.yml
name: Beta
on:
  push:
    branches: [main]
jobs:
  ios:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with: { flutter-version: '3.x' }
      - run: flutter pub get
      - run: flutter test
      - run: bundle exec fastlane beta
        env:
          MATCH_PASSWORD: \${{ secrets.MATCH_PASSWORD }}
          APP_STORE_KEY: \${{ secrets.APP_STORE_KEY }}
\`\`\`

### Flutter iOS beta — Codemagic (managed signing)

\`\`\`yaml
workflows:
  beta:
    name: iOS Beta
    environment:
      flutter: stable
      ios_signing:
        distribution_type: app_store
        bundle_identifier: com.example.app
    scripts:
      - flutter test
      - flutter build ipa --release
    publishing:
      app_store_connect:
        api_key: $APP_STORE_KEY
        submit_to_testflight: true
\`\`\`

The GitHub Actions version requires you to wire signing secrets; Codemagic manages signing in its environment. Both get you a TestFlight build — the choice is about where you want to own the complexity.`,whenToChoose:{first:"**Choose GitHub Actions when:** your code is in GitHub, you want CI config reviewed in PRs with native branch protection, you automate more than mobile builds (bots, hygiene, deployments), or you want self-hosted runners to cut macOS cost. This is our production choice.",second:"**Choose Codemagic when:** iOS signing is a burden you want fully offloaded, you want managed Mac hardware, your CI needs are mobile-only, or you have no existing GitHub Actions investment. A strong choice for signing-averse or mobile-only teams."},relatedArticles:["github-actions-branch-protection-guardrails","automate-pull-request-hygiene","flutter-build-flavors-guide"],relatedGlossary:["trunk-based-development","build-flavors"],faqs:[{q:"Are GitHub Actions macOS minutes too expensive for Flutter?",a:"They are pricier than Linux (~10x), but for most teams the total is manageable, especially with caching and self-hosted mac runners. If build volume is very high, self-hosted runners or Codemagic's pricing may be cheaper — do the math for your cadence."},{q:"Can Codemagic trigger from GitHub PRs?",a:"Yes — Codemagic integrates with GitHub and can build on PRs, reporting status checks back. The integration is solid; it is just less native than GitHub Actions' in-repo workflows for branch-protection governance."},{q:"Which is better for a solo Flutter dev?",a:"If you are already on GitHub, GitHub Actions + Fastlane is the path of least resistance and keeps everything in the repo. If you dread iOS signing, Codemagic's managed signing saves you a weekend of pain."},{q:"Can I run unit and widget tests on both platforms?",a:"Yes — `flutter test` runs identically on GitHub Actions Linux runners and Codemagic. This is where GitHub Actions has a real cost advantage: unit and widget tests do not need macOS, so they run on cheap Linux minutes. Only iOS build/sign/archive steps require macos runners. A smart pipeline splits the job: run tests on Linux, then fan out to a macOS runner only for the iOS build. Codemagic charges Mac pricing for the entire pipeline, which makes test-heavy workflows more expensive per run."}]},{slug:"feature-flags-vs-ab-testing",title:"Feature Flags vs A/B Testing: Different Tools, Different Jobs",seoTitle:"Feature Flags vs A/B Testing: Compared",description:"Feature flags vs A/B testing: release governance vs experimentation — what each is for and why conflating them causes bad decisions.",subjects:["Feature Flags","A/B Testing"],category:"Growth",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`**Feature flags control who can see a feature (release governance). A/B testing measures which variant performs better (experimentation).** They overlap — an A/B test is often implemented *using* feature flags — but they are different tools with different jobs. Conflating them leads to shipping flags without metrics, or running tests without rollout safety.

Use **feature flags** for trunk-based development, dark launches, staged rollouts, and kill switches. Use **A/B testing** when you have a metric you want to move and a hypothesis about how. In practice: flag every non-trivial feature, and A/B test only where you have the volume and a clear success metric.`,detailedComparison:`## What each solves

**Feature flags** decouple **deployment from release**. You merge code to main (deployed) but keep a feature off for users until it is ready (released). Variants: on/off, percentage rollout, audience targeting, kill switch. The goal is **safety and control**.

**A/B testing** compares two or more variants against a **success metric** (conversion, retention, click-through). Users are randomized into cohorts, you collect telemetry, and a statistical test decides whether the difference is significant. The goal is **learning**.

An A/B test is often *implemented* with a feature flag (flag returns variant A or B), which is why people conflate them. But a flag without measurement is just a rollout tool, and a measurement without controlled rollout is just analytics.

## When to flag without testing

Most flags are not experiments. You flag a risky refactor to roll out to 1% then 10% then 100%, watching crash rates — that is release governance, not an experiment. You flag a feature dark-launched behind a toggle so you can turn it off without a hotfix — that is a kill switch. Trunk-based development depends on this: incomplete features merge to main behind a flag.

## When to A/B test

A/B testing is worth it when: you have enough users to reach statistical significance in a reasonable time, you have a clear primary metric, and the change is consequential enough to justify the rigor. Small UI tweaks on a 6M-user app? Worth testing. Niche B2B feature with 200 users? Probably not — just ship it and watch qualitatively.

## The trap: flags as permanent config

The most common failure mode is flags that never get cleaned up. A flag added for a rollout stays in the codebase for years, branching logic accumulating. Pair every flag with a removal ticket once it reaches 100%. The same applies to concluded A/B tests — ship the winner and delete the loser variant.

## Tooling

Feature flags: GrowthBook, LaunchDarkly, Firebase Remote Config, PostHog, or a homegrown config service. A/B testing: the same tools often do both (GrowthBook, PostHog, Firebase A/B testing). At the app layer, a flag-service abstraction lets you swap providers.`,comparisonTable:{headers:["Feature","Feature Flags","A/B Testing"],rows:[["Purpose","Release control / governance","Experimentation / learning"],["Question answered","Who sees this?","Which variant wins?"],["Variants","On/off, %, audience","2+ randomized cohorts"],["Needs metrics","No (often watches crashes)","Yes (primary success metric)"],["Statistical rigor","None needed","Significance testing"],["Typical duration","Days to weeks (rollout)","Until significance reached"],["Cleanup","Remove flag at 100%","Ship winner, delete loser"],["Overlap","Used to implement A/B tests","Implemented via flags"],["Best for","Trunk-based, dark launches, kill switches","Conversion, retention optimization"]]},codeComparison:`### Feature flag — staged rollout (no measurement)

\`\`\`dart
final flag = await flagService.eval('new_checkout', user: currentUser);
// flagService controls % rollout + audience targeting
if (flag.enabled) {
  return NewCheckoutFlow();
} else {
  return LegacyCheckoutFlow();
}
\`\`\`

### A/B test — randomized variant + metric tracking

\`\`\`dart
final variant = await experiment.assign(
  'checkout_redesign_v2',
  user: currentUser,
  // variants: 'control' | 'treatment'
);

// track the primary metric on conversion
analytics.capture('checkout_completed', {
  'experiment': 'checkout_redesign_v2',
  'variant': variant,
  'value_usd': order.total,
});

return variant == 'treatment' ? NewCheckoutFlow() : LegacyCheckoutFlow();
\`\`\`

The flag version gates access. The experiment version randomizes and instruments. Same plumbing, different intent — and the experiment only means something if you have the volume and a defined metric.`,whenToChoose:{first:"**Choose feature flags when:** you practice trunk-based development, you want to decouple deploy from release, you need staged rollouts or kill switches, or you are dark-launching a risky change. This is a release-engineering tool — default to flagging non-trivial features.",second:"**Choose A/B testing when:** you have a clear success metric, enough users to reach significance, a hypothesis about user behavior, and the change is consequential. Not every flag needs a test — test where the decision is genuinely uncertain and measurable."},relatedArticles:["github-actions-branch-protection-guardrails","ai-weekly-engineering-reviews"],relatedGlossary:["feature-flags","trunk-based-development"],faqs:[{q:"Do I need a fancy tool for feature flags?",a:"No. A simple remote config (Firebase Remote Config, a JSON file on a CDN, PostHog) works for most apps. You need a flag service when you want fine-grained audience targeting, instant kill switches, or experimentation layered on top. Start simple; adopt a platform when pain demands it."},{q:"When is A/B testing a waste of time?",a:"When you lack the user volume to reach significance, when you have no clear primary metric, or when the change is obviously better (accessibility fixes, crash fixes). Testing for the sake of testing burns engineering time and produces noise."},{q:"Should every flag be cleaned up?",a:"Yes. Every rollout flag should have a removal ticket once it reaches 100%. Accumulated flags create branching debt that makes the codebase harder to reason about. Concluded experiments should ship the winner and delete the loser."},{q:"Can I run an A/B test without a dedicated experimentation platform?",a:"Yes for simple cases — assign a variant based on a stable user ID hash (so the same user always sees the same variant), log the assignment and the outcome metric to your analytics (PostHog, Amplitude, Firebase Analytics), and run a chi-square or t-test yourself once you have enough samples. This is fine for one-off tests. You need a real platform (GrowthBook, PostHog Experiments, LaunchDarkly) when you want automatic significance calculation, mutual exclusion between concurrent experiments, and audience targeting without hand-rolling the bucketing logic."}]},{slug:"patrol-vs-maestro",title:"Patrol vs Maestro: Flutter Integration Testing",seoTitle:"Patrol vs Maestro: Flutter E2E Testing Compared",description:"Patrol vs Maestro for Flutter integration tests: Dart-native vs YAML-based, custom finder vs accessibility, and which fits a Flutter-first team.",subjects:["Patrol","Maestro"],category:"Testing",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:"**Use Patrol if your team writes Dart and wants integration tests that live next to unit/widget tests with full access to Flutter internals and native plugins. Use Maestro if you want simple, human-readable YAML flows that non-engineers can author and that run across platforms with minimal setup.**\n\nFor a Flutter-Dart team like ours, **Patrol** is the better fit: tests are Dart, finders are Dart, you can mock platform channels, and CI integration is a `flutter test` invocation. Maestro is fantastic for smoke-test flows and cross-platform acceptance tests where simplicity beats expressiveness.",detailedComparison:`## Authoring model

**Patrol** tests are written in **Dart** using \`integration_test\` + patrol's custom test framework. You get Dart finders, \`pumpAndSettle\`, and the full Flutter testing API. Native interactions (permissions, webview, notifications) are handled via patrol's native automation.

**Maestro** tests are written in **YAML flows** — a declarative DSL: \`launchApp\`, \`tapOn\`, \`assertVisible\`. No Dart. Designed to be readable by product managers and QA, not just engineers.

## Finders and robustness

Patrol uses Flutter's widget finders (Keys, text, semantics) — precise, typed, refactor-friendly if you use Keys. Maestro uses accessibility identifiers and visible text — robust to widget tree changes but coarser, and dependent on labels being present.

## Native and plugin coverage

Patrol's standout feature: it can interact with **native UI outside Flutter** (permission dialogs, webviews, notifications) via its native automation layer. Standard \`integration_test\` cannot. For apps with heavy native plugin interaction (camera, push notifications), Patrol is the only pure-Dart option that reaches outside Flutter.

Maestro also handles native UI across platforms — that is part of its cross-platform promise — but you author in YAML, not Dart, so complex logic is harder.

## CI and speed

Patrol runs as \`flutter test integration_test/\` — integrates with any CI that runs Flutter, including our GitHub Actions setup. Maestro runs via its CLI and can target Android, iOS, and web. Both are CI-friendly; Patrol fits a Flutter-native pipeline more naturally.

## Maintenance cost

Maestro flows are shorter and more readable but break when labels change and are harder to debug for complex flows. Patrol tests are longer Dart code but benefit from IDE support, type checking, and refactoring tools.

## Selectors and test stability

The selector strategy is the single biggest factor in how maintainable your integration tests are. Patrol lets you use \`ValueKey\` finders — the same keys your widgets already use — so a rename is caught by the compiler or at worst by a clear 'element not found' error. Maestro relies on accessibility identifiers and visible text strings; a marketing copy change can break a flow silently in CI. If you go with Maestro, establish a convention of stable accessibility IDs on every interactive widget and treat them like a public API — never change the ID without updating the flows. Either way, avoid brittle selectors like nth-child or screen position, which break on any layout shift.`,comparisonTable:{headers:["Feature","Patrol","Maestro"],rows:[["Language","Dart","YAML DSL"],["Authoring","Engineer-friendly","Readable by non-engineers"],["Finders","Flutter widget finders (Keys)","Accessibility IDs / visible text"],["Native UI access","Yes (permissions, webview)","Yes (cross-platform)"],["Platform channels mocking","Yes","No"],["Runs via","flutter test","Maestro CLI"],["Debugging","Dart debugger / IDE","Flow logs / screenshots"],["Best for","Flutter-Dart teams, complex flows","Smoke tests, cross-platform acceptance"]]},codeComparison:`### Patrol — Dart integration test

\`\`\`dart
import 'package:patrol/patrol.dart';

void main() {
  patrolTest('login flow', ($) async {
    await $.pumpWidgetAndSettle(MyApp());
    await $(#emailField).enterText('user@example.com');
    await $(#passwordField).enterText('password');
    await $(#loginButton).tap();
    expect($(#homeScreen), findsOneWidget);
    // patrol can also grant native permission dialogs:
    // await $.native.grantPermissionWhenInUse();
  });
}
\`\`\`

### Maestro — YAML flow

\`\`\`yaml
# login_flow.yaml
appId: com.example.app
---
- launchApp
- tapOn:
    id: "email_field"
- inputText: "user@example.com"
- tapOn:
    id: "password_field"
- inputText: "password"
- tapOn: "Login"
- assertVisible: "Home"
\`\`\`

Patrol is typed and debugger-friendly; Maestro is declarative and readable. The right choice depends on who authors tests and how much native interaction you need.`,whenToChoose:{first:"**Choose Patrol when:** your team writes Dart, tests live next to the app code, you need to interact with native UI (permissions, webviews) or mock platform channels, or you want IDE/debugger support. The natural choice for a Flutter-first engineering team.",second:'**Choose Maestro when:** you want simple smoke/acceptance flows readable by QA or product, you need cross-platform coverage (Android + iOS + web) from one YAML, or you want to start with E2E tests in an hour. Great for the 80% case of "does the critical path still work."'},relatedArticles:["automate-pull-request-hygiene","managing-large-flutter-codebases"],relatedGlossary:["crash-free-rate"],relatedGuides:["testing-strategy","build-release-pipeline"],faqs:[{q:"Can I use both Patrol and Maestro?",a:"Yes. A common setup is Patrol for engineer-authored regression tests (complex flows, native interaction) and Maestro for quick smoke tests on every release. They serve different authoring audiences."},{q:"Which is faster to set up?",a:"Maestro — install the CLI, write a YAML, run. Patrol requires Dart test files and the integration_test setup, which is more initial work but pays off as tests grow complex."},{q:"Does Patrol handle iOS permissions dialogs?",a:"Yes — that is one of its headline features. Patrol's native automation can tap system permission dialogs, which standard integration_test cannot. This is a decisive advantage for apps that test permission-gated flows."},{q:"How flaky are Patrol and Maestro tests in CI?",a:"Both have flake risk, but from different sources. Patrol tests are more stable against UI label changes because you use typed Keys, not visible text — but they can flake on animations not settling (`pumpAndSettle` timing out) or on native dialog race conditions. Maestro flows flake when accessibility IDs or text labels change, and they are harder to debug because you get flow logs and screenshots, not a Dart stack trace. For either tool, the flake-reduction playbook is the same: use stable selectors (Keys for Patrol, stable accessibility IDs for Maestro), add explicit waits before assertions, and run tests on fixed device OS images in CI rather than shared ephemeral runners that may have different OS versions."},{q:"Which has better parallelism for large test suites?",a:"Patrol supports running tests in parallel across multiple simulators/emulators via its custom test runner, which can dramatically cut wall-clock CI time for large suites. Maestro has `maestro test` with shard support but parallelism is more manual — you split flows across jobs and aggregate results yourself. For a team with 100+ integration tests where CI duration matters, Patrol's built-in parallelism on familiar Flutter test infrastructure is an advantage."}]},{slug:"dio-vs-http",title:"Dio vs http: Flutter Networking Package Showdown",seoTitle:"Dio vs http: Flutter Networking Compared",description:"Dio vs http for Flutter: interceptors, cancellation, FormData, retries, and when the standard http package is enough — from a production networking layer.",subjects:["Dio","http"],category:"Networking",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:"**Use Dio for any app with non-trivial networking: interceptors, token refresh, file uploads, request cancellation, timeout policies, or retry logic. Use the `http` package for one-off scripts or tiny apps with a couple of GETs.**\n\n`http` is the official, minimal Dart HTTP client — fine and boring for simple cases. Dio is a richer client built for real apps: interceptors (auth, logging, retry), `CancelToken`, `FormData` for multipart, and consistent error handling via `DioException`. In a 60+ module production app, Dio's interceptor stack is load-bearing infrastructure.",detailedComparison:"## Surface area\n\n`http` is intentionally minimal: `get`, `post`, `put`, `delete`, `head`, `patch`. You get a `Response` with a body string/bytes. No interceptors, no cancellation tokens, no built-in retry.\n\nDio wraps a similar core with a much richer API: interceptors (request/response/error), `CancelToken`, `FormData` (multipart uploads), configurable timeouts, response type control (JSON, bytes, stream), and a typed `DioException` with a clear `type` enum.\n\n## Interceptors — the decisive feature\n\nInterceptors are why production apps pick Dio. An auth interceptor attaches the bearer token and refreshes it on 401; a logging interceptor records every request for debugging; a retry interceptor retries transient failures. Composing these in one place beats scattering `headers['Authorization'] = ...` across every call site.\n\n```dart\ndio.interceptors.add(InterceptorsWrapper(\n  onRequest: (options, handler) {\n    options.headers['Authorization'] = 'Bearer $token';\n    handler.next(options);\n  },\n  onError: (e, handler) async {\n    if (e.response?.statusCode == 401) {\n      await refreshToken();\n      return handler.resolve(await dio.fetch(e.requestOptions)));\n    }\n    handler.next(e);\n  },\n));\n```\n\nWith `http`, you reimplement this as a wrapper function and call it everywhere, or wrap every call manually.\n\n## Cancellation\n\nDio's `CancelToken` lets you cancel in-flight requests (e.g. when a user navigates away from a search screen). `http` has no cancellation primitive — you rely on the underlying `HttpClient` or ignore the result.\n\nFor typeahead/search UIs where stale responses must be discarded, cancellation is essential. We use it across every search-driven screen.\n\n## File uploads\n\nDio's `FormData` handles multipart uploads cleanly, including progress callbacks. `http` supports `MultipartRequest` but with less ergonomic progress reporting. For apps that upload images/documents (most consumer apps), Dio is noticeably smoother.\n\n## When http is fine\n\nIf your app makes five GETs to a public API with no auth, no uploads, and no cancellation needs, `http` is simpler and has zero extra dependencies. Do not reach for Dio for a prototype weather widget.\n\n## Logging and observability\n\nIn production, you need to see what your app is sending and receiving — for debugging user-reported issues and for performance monitoring. Dio's `LogInterceptor` can log full request/response bodies, headers, and timing, and you can gate verbosity by environment (verbose in dev, redacted in prod). Sentry's Dio integration automatically captures failed HTTP requests as breadcrumbs, so a crash report shows the exact API call that preceded it. With `http`, you build your own logging wrapper and there is no first-party Sentry breadcrumb integration — you manually capture the request context. For a 6M-user app where triaging a bug means correlating a crash with the API response that triggered it, Dio's observability story is a real operational advantage.",comparisonTable:{headers:["Feature","Dio","http"],rows:[["Interceptors","First-class","None (DIY wrapper)"],["Cancellation","CancelToken","None"],["Timeouts","Configurable per-request","Global only"],["Multipart / FormData","Ergonomic + progress","MultipartRequest (basic)"],["Retry logic","Interceptor or built-in","DIY"],["Auth / token refresh","Interceptor pattern","Manual per call"],["Error model","DioException with type enum","ClientException (basic)"],["Streaming response","Yes","Yes (via HttpClient)"],["Best for","Real apps with networking complexity","Scripts, tiny apps"]]},codeComparison:`### Authenticated GET with token refresh — Dio

\`\`\`dart
final dio = Dio(BaseOptions(baseUrl: 'https://api.example.com'));
dio.interceptors.add(AuthInterceptor(refreshToken));

// every request gets auth, retries on 401, cancels on navigate-away
final r = await dio.get('/me', cancelToken: cancelToken);
\`\`\`

### Authenticated GET — http

\`\`\`dart
// you must attach headers and handle refresh at every call site
final r = await http.get(
  Uri.parse('https://api.example.com/me'),
  headers: {'Authorization': 'Bearer $token'},
);
if (r.statusCode == 401) {
  await refreshToken();
  // ... retry manually
}
// no cancellation, no interceptor reuse
\`\`\`

Dio centralizes cross-cutting concerns; http pushes them to every call site. For an app with auth, uploads, and cancellation needs, Dio is the clear production choice.`,whenToChoose:{first:"**Choose Dio when:** the app has auth/token refresh, file uploads, request cancellation, retry policies, or any cross-cutting networking concern. Interceptors make the networking layer maintainable. The default for real apps.",second:"**Choose http when:** you are writing a script, a tiny app with a few unauthenticated GETs, or you want zero extra dependencies. Simpler is better when the complexity is not there."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["repository-pattern","either-failure-pattern"],faqs:[{q:"Is Dio heavier than http?",a:"Marginally in package size, negligible at runtime. The interceptor model has trivial overhead per request. For any app where networking is a first-class concern, the productivity gain vastly outweighs the footprint."},{q:"Can I use interceptors with http?",a:"Not natively. You wrap calls in a helper function that does the auth/logging/retry. It works but scatters logic and is harder to compose than Dio's interceptor chain. At a certain complexity, migrating to Dio is cleaner."},{q:"Does Dio work with Retrofit codegen?",a:"Yes — `retrofit` (the Dart package) generates type-safe API clients on top of Dio. That gives you typed API interfaces with all of Dio's interceptor/cancellation benefits. A great combo for a large API surface."},{q:"How do I test a repository that uses Dio?",a:"Use Dio's built-in `MockAdapter` or inject a mock `Dio` instance into your repository. Because Dio is a concrete class with a clean interface, you mock it at the `Dio` level — set up `when(dio.get('/path'))` responses and assert on the calls. With `http`, you typically mock the `http.Client` interface, which works but means your test doubles model a lower-level abstraction. The practical difference: Dio's interceptor-aware mock lets you test the full request pipeline (including auth header injection) in a unit test, while mocking `http.Client` tests only the final request/response and leaves interceptor-equivalent logic untested."}]},{slug:"freezed-vs-json-serializable",title:"Freezed vs json_serializable: Dart Model Codegen",seoTitle:"Freezed vs json_serializable: Dart Codegen Compared",description:"Freezed vs json_serializable: sealed unions, copyWith, equality, immutability — when Freezed's union modeling wins over plain JSON mapping.",subjects:["Freezed","json_serializable"],category:"Code Generation",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:"**Use Freezed when you need immutable data classes with `copyWith`, value equality, sealed unions (success/loading/error states), and JSON. Use json_serializable when you only need JSON (de)serialization on plain mutable Dart classes.** Freezed does more; json_serializable does one thing.\n\nThey compose — Freezed uses json_serializable under the hood for the JSON part. In practice, reach for Freezed for your **state and domain models** (which benefit from immutability, unions, and copyWith) and json_serializable for **DTOs** where a plain class with JSON mapping is enough.",detailedComparison:"## Scope\n\n**json_serializable** generates `fromJson`/`toJson` methods for a Dart class annotated with `@JsonSerializable()`. It handles field renaming, nullable vs required, enums, and nested objects. The class itself is an ordinary Dart class — you can make it mutable.\n\n**Freezed** generates a full immutable data class: private constructor, `copyWith` with nullable-override semantics, `==`/`hashCode` (value equality), `toString`, and — its killer feature — **sealed unions** for modeling state:\n\n```dart\n@freezed\nclass AppState with _$AppState {\n  const factory AppState.loading() = _Loading;\n  const factory AppState.success(Data data) = _Success;\n  const factory AppState.error(String message) = _Error;\n}\n// exhaustive switch via .when/.map\n```\n\n## copyWith and equality\n\nFreezed's `copyWith` handles nested objects and lets you set a field to null (a notorious pain with hand-written copyWith). It generates value equality so two `User(name: 'A')` instances are equal — essential for BLoC/Riverpod rebuild checks. Plain Dart classes have reference equality by default.\n\nFor state classes where you compare previous vs current state to decide rebuilds (BLoC `buildWhen`, Riverpod `select`), value equality is not optional — and Freezed gives it for free.\n\n## Sealed unions for state\n\nModeling `Loading | Success<T> | Error` as a sealed union with exhaustive `switch`/`.when` is the idiomatic Dart way to represent async state. Freezed makes this trivial; with plain classes you hand-roll an abstract base and subclasses, which is error-prone.\n\n## JSON\n\nFreezed integrates json_serializable for JSON support — add `fromJson`/`toJson` and you get both immutability and serialization. So Freezed is a superset for the JSON use case, with the trade-off of more code generation and a slightly steeper learning curve.\n\n## When plain json_serializable wins\n\nFor a simple API response DTO with five fields, no state modeling, and no need for immutability — json_serializable alone is lighter. You avoid Freezed's generated file size and the union API. Match the tool to the model's role.\n\n## Build time and project structure\n\nFreezed generates more code per model than json_serializable — roughly 3-5x the generated file size — because it produces copyWith, equality, hashCode, toString, and union machinery. In a project with 200+ Freezed models, `build_runner` can take 60-90 seconds on a cold build. The mitigation: use `build_runner watch` during development (incremental rebuilds are fast) and run full builds only in CI. Structure your project so domain/state models (Freezed) and DTOs (json_serializable) live in separate barrels — this makes the codegen boundary clear and lets you run targeted `build_runner` on just the layer that changed.",comparisonTable:{headers:["Feature","Freezed","json_serializable"],rows:[["JSON (de)serialization","Yes (via json_serializable)","Yes"],["Immutability","Enforced (final fields)","Optional"],["copyWith","Generated (null-aware)","None"],["Value equality (==)","Generated","None (reference)"],["Sealed unions","First-class (.when/.map)","No"],["toString","Generated","None"],["Scope","Data/state models","JSON mapping only"],["Generated code size","Larger","Smaller"],["Best for","State, domain, union models","Simple DTOs"]]},codeComparison:`### State model — Freezed (union + copyWith + equality)

\`\`\`dart
@freezed
class UserState with _$UserState {
  const factory UserState.loading() = _Loading;
  const factory UserState.success({required User user}) = _Success;
  const factory UserState.error(String message) = _Error;
}

// exhaustive handling
state.when(
  loading: () => Spinner(),
  success: (user) => Profile(user: user),
  error: (msg) => ErrorView(msg),
);
\`\`\`

### DTO — json_serializable (plain JSON mapping)

\`\`\`dart
@JsonSerializable()
class UserDto {
  final int id;
  final String name;
  UserDto({required this.id, required this.name});
  factory UserDto.fromJson(Map<String, dynamic> json) => _$UserDtoFromJson(json);
  Map<String, dynamic> toJson() => _$UserDtoToJson(this);
}
\`\`\`

Use Freezed for state/domain models that need unions, immutability, and equality. Use json_serializable for plain API DTOs. They coexist in the same codebase — different tools for different model roles.`,whenToChoose:{first:"**Choose Freezed when:** you model state (loading/success/error), need immutable data classes with copyWith and value equality, want exhaustive union handling, or your domain entities benefit from immutability. The default for BLoC/Riverpod state classes.",second:"**Choose json_serializable when:** you only need JSON mapping on a simple DTO, immutability and unions are overkill, or you want minimal generated code. Pair it with Freezed in the same project for different model roles."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["reactive-programming","either-failure-pattern"],faqs:[{q:"Does Freezed replace json_serializable?",a:"No — Freezed uses json_serializable under the hood for JSON. Freezed adds immutability, copyWith, equality, and unions on top. You can use both in the same project: Freezed for state/domain, json_serializable for plain DTOs."},{q:"Is Freezed's generated code slow to build?",a:"It adds to build_runner time but is manageable. For large codebases, use `build_runner watch` during development and run full builds in CI. The generated-code size is a trade-off for the runtime safety and ergonomics."},{q:"Do I need value equality for BLoC states?",a:"Yes, if you rely on buildWhen/select comparing previous vs current state. Hand-writing == for every state class is error-prone; Freezed generates correct equality for free. This is a strong reason to use Freezed for state models."},{q:"Can I use Freezed with Dart 3 sealed classes instead of the @freezed union?",a:"Yes, and it is the modern approach. Dart 3 introduced native `sealed` classes with exhaustive `switch`, which covers the union-use-case that Freezed pioneered. You can use `@freezed` with sealed class syntax to get native exhaustive pattern matching plus Freezed's generated `copyWith`, equality, and JSON. If you only need the sealed union without copyWith or equality, a hand-written Dart 3 sealed class is enough and generates nothing. We use Freezed on top of Dart 3 sealed classes for state models that also need copyWith and value equality — the combination is the best of both."}]},{slug:"revenuecat-vs-stripe",title:"RevenueCat vs Stripe: In-App and Web Subscriptions for Flutter Apps",seoTitle:"RevenueCat vs Stripe for Subscriptions: One or Both?",description:"RevenueCat vs Stripe in 2026: store vs web subscriptions, link-out rules in the US, EU, UK and Australia, real fees, and how to run both.",subjects:["RevenueCat","Stripe"],category:"Monetization",date:"2026-08-10",dateModified:"2026-12-08",quickAnswer:`**Use RevenueCat for App Store and Google Play subscriptions and Stripe for web payments — and if you sell on both, use both, with RevenueCat as the single source of truth for who is subscribed.** They are not competitors: RevenueCat is not a payment processor. It sits on top of StoreKit, Google Play Billing and (on the web) Stripe, validates every purchase, and tells your app what each user is entitled to. Stripe moves the money for purchases made on the web.

What changed in 2025–2026 is *where* you may send users to a web checkout. US apps can now link out from the app, the EU and Google Play allow it with a 10–15% store fee, and the UK and Australia are mid-change. Once that fee is added, a link-out from the app often earns **less** than an in-app purchase; the clear win is sign-ups that **start on the web** (your site, ads, email), which pay no store commission anywhere.

At iStoria (6M+ learners), RevenueCat is our subscription engine on iOS and Android — one entitlement state across both stores, and constant paywall experiments — and purchases outside the stores go through a Stripe checkout, which we migrated from Paddle.`,detailedComparison:`## Two different jobs

**RevenueCat** is subscription infrastructure. It wraps StoreKit and Google Play Billing in one SDK, validates purchases on its servers, keeps one entitlement state per user across platforms, sends webhooks to your backend, and gives you MRR, churn and paywall experiments in one dashboard. It never touches card payments: Apple, Google or Stripe pay you.

**Stripe** is a payment processor plus a billing engine: Stripe Checkout takes the payment, and Stripe Billing handles renewals, failed-payment retries and the customer portal. It knows nothing about the App Store or Google Play.

They overlap on the web. **RevenueCat Web** (Web Purchase Links, the Web SDK, web paywalls and funnels) runs either on RevenueCat Billing, which uses Stripe as the payment gateway, or on your own Stripe Billing or Paddle Billing account. So for web sales the real question is not RevenueCat *or* Stripe, but who owns the checkout and the subscription lifecycle. For the Flutter packages behind each option, see the [best Flutter monetization packages](/flutter/best/monetization/).

## Merchant of record: who handles tax

On the App Store and Google Play, Apple and Google are the merchant of record: they collect and remit VAT, GST and sales tax for you. On the web with Stripe, **you** are the merchant of record by default, so tax registration, collection and filing become your job (Stripe Tax calculates it). To hand that off, Stripe Managed Payments makes Stripe the merchant of record where it's supported (RevenueCat supports it through its Stripe Billing integration), and Paddle is a merchant of record by design, at 5% + 50¢ per transaction. iStoria's web checkout moved from Paddle to Stripe; in general that move trades Paddle's higher fee for lower fees and more control, but tax becomes your job unless you add Managed Payments.

## Where you can send users to a web checkout (December 2026)

Apple and Google decide this per storefront, and the rules moved fast in 2025–2026:

| Storefront | iOS (App Store) | Android (Google Play) |
|---|---|---|
| United States | Allowed since the 2025 Epic v. Apple ruling. Apple may charge a cost-based commission on linked purchases; the amount is still in court (Apple proposed 15% in August 2026). | Allowed (external content links program): 10% service fee on subscriptions bought within 24 hours of the link. |
| European Union | Allowed with Apple's external purchase link entitlement: 15% commission on linked purchases, 10% for Small Business Program developers (EU terms from October 2026). | Allowed under Google's 2026 fee model: 10% service fee on subscriptions. |
| United Kingdom | Not yet: the CMA consulted on steering rules in mid-2026, and final rules were pending at the time of writing. | Allowed since 30 June 2026: 10% service fee on subscriptions. |
| Australia | Ordered by the Federal Court in October 2026 for Australian accounts; Apple has said it will appeal. | Allowed under Google's 2026 settlement terms, authorised by the ACCC. |

Two rules hold everywhere. A purchase that **starts outside the app** — your website, an ad, an email — pays no store commission, and Apple's guideline 3.1.3(b) lets the app unlock it, as long as the same subscription is also sold as an in-app purchase. And where link-outs aren't allowed, the app must not point users to the cheaper web price. These rules change every few months, so check Apple's and Google's current terms for each storefront before you ship a web button.

## What you keep on a $9.99/month subscription

Before tax, US card, standard published rates:

| Where the sale happens | Fees | You keep |
|---|---|---|
| App Store, standard rate (first year) | 30% | $6.99 |
| App Store, Small Business Program or after year one | 15% | $8.49 |
| Google Play Billing (US, UK, EEA) | 10% service + 5% billing fee | $8.49 |
| Web checkout, sale starts on the web (Stripe Billing) | 2.9% + 30¢ + 0.7% | $9.33 |
| Link-out at a 10% store fee (Google Play; Apple EU small developers) | 10% + Stripe fees | $8.33 |
| Link-out at a 15% store fee (Apple EU; Apple's proposed US rate) | 15% + Stripe fees | $7.83 |

The pattern: for most subscription apps, a link-out from the app nets **less** than an in-app purchase once the store's link fee and card fees stack up, and you trade a one-tap store sheet for a web checkout. Link-outs pay off mainly for apps on the 30% tier. The big margin gain is web sign-ups that never pass through the app, which is why a web-to-app funnel (ad → web paywall → install → log in) is usually the first web channel worth building. Carrying that purchase through the install takes a deferred deep link: RevenueCat's Redemption Links do it for purchases, and it's the problem I built [AdTo](/case-studies/adto/) to solve. RevenueCat's 1% (above $2.5K MTR) applies to every row, so it doesn't change the comparison.

## Unifying entitlements across stores and web

One rule makes it work: **identify every user with your own ID everywhere.** Call \`Purchases.logIn(userId)\` in the app and use the same App User ID for web purchases. Then:

- **RevenueCat Web** (Web Purchase Links, the Web SDK, web paywalls) attaches web purchases to that ID for you, on RevenueCat Billing or your own Stripe Billing.
- **Your own Stripe Checkout**: when Stripe sends \`customer.subscription.created\`, your backend posts the subscription ID to RevenueCat's \`POST /v1/receipts\` with \`X-Platform: stripe\` — or you let RevenueCat track it automatically from Stripe server notifications.

The app keeps reading one thing — \`CustomerInfo.entitlements\` — no matter where the user paid. Two details bite in production: RevenueCat refreshes Stripe subscriptions on the same schedule as store ones, so a web cancellation can take up to two hours to show unless your backend re-posts the subscription; and the SDK caches customer info, so invalidate the cache when the user comes back from a web checkout.`,comparisonTable:{headers:["Feature","RevenueCat","Stripe"],rows:[["What it is","Subscription platform over the stores and web","Payment processor + billing engine"],["Where sales happen","App Store, Google Play, and web via RevenueCat Web","Web checkout, payment links, your own site"],["Moves the money","No — Apple, Google or Stripe pay you","Yes"],["Merchant of record (tax)","Apple / Google for store sales","You, unless you use Managed Payments"],["Pricing","Free under $2.5K MTR, then 1% of MTR","2.9% + 30¢ per US card charge, +0.7% for Billing"],["Store commission","15–30% on in-app purchases","None on web-first sales; 10–15% on app link-outs"],["Cross-platform entitlements","Built in (App User ID)","Via RevenueCat or your backend"],["Paywalls and experiments","Built in, mobile and web","Build your own"],["Subscription analytics","MRR, churn, trials across stores and web","Stripe revenue only"],["Use together?","Yes — tracks Stripe purchases","Yes — as the web billing engine"]]},codeComparison:`### In-app subscription — RevenueCat (purchases_flutter 12)

\`\`\`dart
await Purchases.configure(PurchasesConfiguration(revenueCatApiKey));
await Purchases.logIn(user.id); // the same ID you use on the web

final offerings = await Purchases.getOfferings();
final monthly = offerings.current?.monthly;
if (monthly != null) {
  final result = await Purchases.purchase(PurchaseParams.package(monthly));
  final isPro = result.customerInfo.entitlements.active.containsKey('pro');
}
\`\`\`

\`purchasePackage\` is deprecated in current versions; \`purchase(PurchaseParams)\` returns a \`PurchaseResult\` that carries the updated \`CustomerInfo\`.

### Web subscription — Stripe Checkout, synced to RevenueCat

\`\`\`dart
// Flutter: only offer the web option where link-outs are allowed
final storefront = await Purchases.storefront; // the store account's country
if (linkOutAllowed(storefront?.countryCode)) { // your per-storefront rules
  // (iOS in the EU also needs Apple's external purchase link entitlement)
  final url = await api.createCheckoutSession(plan: 'pro_monthly');
  await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
}

// back in the app: drop the cached state and re-read entitlements
await Purchases.invalidateCustomerInfoCache();
final info = await Purchases.getCustomerInfo();
\`\`\`

\`\`\`js
// Backend: put the App User ID on the Stripe subscription...
const session = await stripe.checkout.sessions.create({
  mode: 'subscription',
  line_items: [{ price: PRO_MONTHLY_PRICE_ID, quantity: 1 }],
  subscription_data: { metadata: { app_user_id: user.id } },
  success_url: 'https://example.com/welcome',
});

// ...then attach the subscription to that user in RevenueCat from the webhook
if (event.type === 'customer.subscription.created') {
  const sub = event.data.object;
  await fetch('https://api.revenuecat.com/v1/receipts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Platform': 'stripe',
      Authorization: \`Bearer \${REVENUECAT_STRIPE_PUBLIC_KEY}\`,
    },
    body: JSON.stringify({ app_user_id: sub.metadata.app_user_id, fetch_token: sub.id }),
  });
}
\`\`\`

RevenueCat owns the entitlement in both flows; Stripe only moves the money for the web one. If you'd rather not run the backend half, RevenueCat Web Purchase Links create the Stripe checkout and attach it to the App User ID for you.`,whenToChoose:{first:"**Choose RevenueCat when:** you sell subscriptions inside an iOS or Android app — the default for in-app purchases. You get server-side validation, one entitlement state across the App Store and Google Play, paywall experiments and subscription analytics without building StoreKit and Play Billing infrastructure. It's also the shortest path to web sales later: RevenueCat Web runs on Stripe and unlocks the same entitlements.",second:"**Choose Stripe directly when:** most of your revenue is on the web (a SaaS product with a companion app), you need billing the stores don't support (usage-based, invoices, seats, B2B), or you sell physical goods or services. **Use both** when you sell on mobile and the web: Stripe processes the web payments and RevenueCat keeps one entitlement per user across the App Store, Google Play and web."},relatedArticles:["managing-large-flutter-codebases"],relatedGlossary:["feature-flags"],faqs:[{q:"Should I use RevenueCat, Stripe, or both if I sell subscriptions on mobile and web?",a:"Both. Use RevenueCat for App Store and Google Play purchases and as the single entitlement source, and Stripe to take payments on the web, either through RevenueCat Web or your own Stripe Checkout synced to RevenueCat. Give users the same App User ID everywhere and the app reads one entitlement no matter where they paid. If you only sell in the app, RevenueCat alone is enough; if you only sell on the web, Stripe alone is."},{q:"Can my iOS app link to a Stripe checkout now?",a:"It depends on the storefront. In the US, yes: Apple must allow buttons and links to a web checkout, though the commission it may charge on those purchases is still being decided in court. In the EU, yes, with Apple's external purchase link entitlement and a 15% commission (10% for small developers). In the UK, not yet as of December 2026, and in Australia a court has ordered it but Apple is appealing. Everywhere, users who subscribe on your website can still unlock the app, as long as the same subscription is also available as an in-app purchase."},{q:"Is moving subscription sign-ups to the web worth it?",a:"For sign-ups that start on the web, yes: on a $9.99 monthly plan you keep about $9.33 with Stripe, versus $6.99 to $8.49 through the stores. For link-outs from inside the app, often not: after a 10 to 15% store link fee plus card fees you keep about $7.83 to $8.33, which only beats in-app purchase if you pay the 30% rate, and a web checkout adds friction compared with a one-tap store sheet. Start with a web-to-app funnel (ad or email, web paywall, install, log in) and test link-outs where the numbers work."},{q:"Do I have to handle VAT and sales tax if I sell through Stripe?",a:"Yes, by default. Apple and Google are the merchant of record for store purchases and handle tax for you; on the web with Stripe you are, so registration, collection and filing are on you (Stripe Tax calculates it). To hand that off, use Stripe Managed Payments where it's available (RevenueCat supports it through its Stripe Billing integration) or a merchant-of-record provider like Paddle, which charges 5% + 50¢ per transaction."},{q:"How do I unlock the Flutter app when a user subscribes on the web?",a:"Give the user the same App User ID on web and mobile by calling Purchases.logIn in the app. With RevenueCat Web the purchase is attached to that ID automatically. With your own Stripe Checkout, post the Stripe subscription ID to RevenueCat's receipts endpoint with the X-Platform: stripe header from your customer.subscription.created webhook, or turn on RevenueCat's automatic Stripe tracking. The app then sees the entitlement in CustomerInfo. Never let the app call Stripe for entitlement checks."}]},{slug:"sentry-vs-firebase-crashlytics",title:"Sentry vs Firebase Crashlytics: Flutter Crash Monitoring",seoTitle:"Sentry vs Firebase Crashlytics: Compared",description:"Sentry vs Firebase Crashlytics for Flutter: grouping, release tracking, performance, source maps, and why a 6M-user app standardized on Sentry.",subjects:["Sentry","Firebase Crashlytics"],category:"Quality",date:"2026-08-10",dateModified:"2026-08-10",quickAnswer:`**Use Sentry if you want best-in-class error grouping, release health tracking, performance monitoring, and rich context (breadcrumbs, tags, user scope) in a single dashboard. Use Firebase Crashlytics if you are already deep in Firebase and want crash reporting with zero additional vendor overhead.**

At iStoria we standardized on **Sentry** because crash-free rate alone is not enough — I need to know *which release* introduced a regression, see the breadcrumb trail that led to a crash, and correlate errors with releases and source maps. Crashlytics is fine for basic crash counts; Sentry is a quality platform.`,detailedComparison:`## Grouping and noise

Sentry's **fingerprinting and grouping** is meaningfully better. It groups similar stack traces intelligently, lets you custom-fingerprint (e.g. group by error code), and deduplicates noise. Crashlytics groups more crudely, which leads to either one issue ballooning with unrelated traces or many duplicate issues.

For a 6M-user app where one crash can generate thousands of events, grouping quality is the difference between a triageable inbox and an ignored one.

## Release health and regression detection

Sentry's **Release Health** tracks crash-free sessions, adoption, and issue counts **per release** — so you can see "crash-free rate dropped from 99.9% to 99.6% in v3.4" and link it to the commits in that release. Crashlytics shows crash-free users/sessions but with less release-correlation tooling.

This is the feature that made us pick Sentry. When a regression ships, I want to know the release and the commit range within minutes, not after digging through Crashlytics filters.

## Performance monitoring

Sentry bundles **performance tracing** (Dart spans, HTTP spans, navigation) alongside errors, so you see slow transactions correlated with errors in the same view. Crashlytics is crash-only; you pair it with Firebase Performance for tracing, which is a separate product and dashboard.

Having errors and traces in one platform is a real workflow advantage for incident triage.

## Context and breadcrumbs

Sentry's **breadcrumbs** (navigation events, HTTP calls, UI taps leading up to a crash) and rich scoping (tags, user context, extra data) give you the reproduction path without a user report. Crashlytics has custom keys and logs but the breadcrumb model is less automatic.

## Firebase integration

If you are already all-in on Firebase (Auth, Firestore, Messaging), Crashlytics is zero-marginal-vendor and integrates with the Firebase console. Sentry is a separate platform. For a Firebase-native team that only needs crash counts, Crashlytics is the path of least resistance.

## Cost

Both have free tiers. Sentry's paid plans scale with events volume; Crashlytics is effectively free (part of Firebase) but you pay for Firebase Performance if you need tracing. For a quality-obsessed app, Sentry's cost is justified by faster regression detection.`,comparisonTable:{headers:["Feature","Sentry","Firebase Crashlytics"],rows:[["Grouping / fingerprinting","Excellent (custom rules)","Basic"],["Release health tracking","First-class (per release)","Crash-free rate, less correlation"],["Performance tracing","Bundled","Separate (Firebase Performance)"],["Breadcrumbs","Automatic, rich","Custom logs/keys"],["Source maps / symbolication","Yes (uploaded per release)","Yes (via dSYM/upload symbols)"],["Dashboard","Unified errors + perf","Firebase console (crash-focused)"],["Setup cost","Separate platform","Zero if already on Firebase"],["Flutter SDK","First-class","First-class"],["Best for","Quality-obsessed, regression tracking","Firebase-native, basic crash counts"]]},codeComparison:`### Sentry — release-scoped capture with breadcrumbs

\`\`\`dart
await Sentry.init((options) {
  options.dsn = 'https://...@sentry.io/...';
  options.tracesSampleRate = 1.0;
  options.release = 'istoria@3.4.0+120'; // enables release health
});

// scoped context — breadcrumbs captured automatically
await Sentry.configureScope((scope) {
  scope.setUser(SentryUser(id: userId));
  scope.setTag('plan', 'pro');
});

await Sentry.captureException(exception, stackTrace: stack);
\`\`\`

### Firebase Crashlytics — basic crash capture

\`\`\`dart
await Firebase.initializeApp();
FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;

// custom keys for context
await FirebaseCrashlytics.instance.setUserIdentifier(userId);
await FirebaseCrashlytics.instance.setCustomKey('plan', 'pro');
await FirebaseCrashlytics.instance.recordError(exception, stack, fatal: false);
\`\`\`

Both capture crashes. Sentry adds release-scoped regression tracking, performance traces, and richer breadcrumbs — the workflow advantages that matter at scale.`,whenToChoose:{first:"**Choose Sentry when:** you need release health tracking and regression detection per release, want errors and performance traces in one platform, value intelligent grouping and breadcrumbs for triage, or run a quality-obsessed app where fast regression detection saves users. Our production choice.",second:"**Choose Firebase Crashlytics when:** you are already deep in Firebase and want crash reporting with no additional vendor, your needs are crash counts and stack traces, or budget demands the effectively-free option. Pair with Firebase Performance if you need tracing."},relatedArticles:["managing-large-flutter-codebases","github-actions-branch-protection-guardrails"],relatedGlossary:["sentry-flutter","crash-free-rate"],faqs:[{q:"Is Crashlytics free?",a:"Effectively yes — it is part of Firebase and has no separate usage-based pricing for crash reporting. If you add Firebase Performance for tracing, that has its own limits. Sentry has a free tier and paid plans scaling with events."},{q:"Can I run Sentry and Crashlytics together?",a:"Yes, during a migration or for redundancy. Both can capture the same Flutter errors. The overhead is double-reporting and two dashboards to triage, so most teams pick one once they have evaluated."},{q:"How do I get Dart stack traces symbolicated in Sentry?",a:"Sentry's Flutter SDK handles Dart stack symbolication automatically for Dart-originated errors. For native (iOS/Android) frames, upload debug symbols (dSYMs/ProGuard mappings) per release — Sentry's upload tooling integrates with CI. Without symbols, native frames show as unresolved."},{q:"How much overhead does Sentry add to app startup and runtime?",a:"The Sentry Flutter SDK initializes in a few milliseconds on startup — negligible relative to Flutter engine init and first-frame render. At runtime, the SDK captures errors asynchronously; the `tracesSampleRate` controls how many transactions are traced (set it to 1.0 in dev, 0.1-0.2 in production to sample). Breadcrumbs and scope enrichment are trivially cheap. The one thing to watch: if you add heavy custom spans around hot paths (e.g. wrapping every database query), that can add up. Profile with the Flutter Performance overlay before and after integration if you are concerned, but for most apps the overhead is invisible to users and well worth the observability."}]}],a=[{slug:"state-management",title:"Best Flutter State Management Packages",seoTitle:"Best Flutter State Management Packages (2026)",description:"The best Flutter state management packages ranked by production readiness, API ergonomics, and ecosystem maturity — evaluated by a Lead Mobile Engineer shipping at 6M+ user scale.",category:"State Management",date:"2026-08-10",dateModified:"2026-08-31",intro:`Choosing a state management package is the single most consequential architecture decision in a Flutter app. Get it right and every feature after it ships cheaply; get it wrong and the whole codebase calcifies.

The packages below are evaluated on four criteria: **production readiness** (can it hold at 6M+ users?), **API ergonomics** (does it get out of the way?), **testing story** (can you unit-test state without a widget tree?), and **ecosystem maturity** (tooling, community, documentation).

At iStoria (6M+ users, 60+ modules), we use **flutter_bloc + Cubit** for every feature. The consistency — every module follows the same event/state pattern — is why four engineers out-ship larger teams.`,packages:[{name:"flutter_bloc",pubUrl:"https://pub.dev/packages/flutter_bloc",oneLiner:"Reactive state management with events, states, and strict separation of business logic from UI.",score:9.5,strengths:["Strict event-driven architecture — every state transition is traceable and testable","Excellent tooling — bloc devtools, concurrency control, and replay","Scales to 60+ modules without entropy — every feature follows the same pattern","Battle-tested at 6M+ user scale (iStoria)"],tradeoffs:["Significant boilerplate — event classes, state classes, bloc classes per feature","Steeper learning curve than Cubit or Riverpod"],bestFor:"Production apps with complex state flows, multiple data sources, and teams that need consistency across modules.",authorExperience:"We use flutter_bloc across all 60+ modules at iStoria. The event/state pattern scales predictably — a new engineer reads any feature's event classes and understands its full behaviour. Combined with Either<Failure, T> error handling, it is the backbone of our 99.9% crash-free rate.",popularity:"6k+ likes on pub.dev"},{name:"riverpod",pubUrl:"https://pub.dev/packages/riverpod",oneLiner:"Reactive caching and state management framework with compile-time safety and no BuildContext dependency.",score:9,strengths:["Compile-time safety — the analyzer catches circular dependencies and missing providers","No BuildContext needed — accessible from tests, services, and background tasks","Auto-dispose providers prevent memory leaks automatically","Rich provider types (FutureProvider, StreamProvider, NotifierProvider)"],tradeoffs:["Different mental model from BLoC/Provider — requires learning Ref, scoping, and provider types","Code generation (riverpod_generator) is recommended for larger apps"],bestFor:"Apps that need compile-time safety, reactive caching, and access to state outside the widget tree.",authorExperience:"I have not used Riverpod at iStoria (we committed to BLoC early), but I have used it in side projects and it excels at compile-time safety and provider composition. The auto-dispose feature is genuinely better than BLoC's manual lifecycle management.",popularity:"6k+ likes on pub.dev"},{name:"provider",pubUrl:"https://pub.dev/packages/provider",oneLiner:"Lightweight InheritedWidget wrapper for dependency injection and simple state management.",score:7,strengths:["Simplest DI story in Flutter — wraps InheritedWidget with a clean API","Officially recommended by the Flutter team","Zero learning curve if you know InheritedWidget"],tradeoffs:["BuildContext-dependent — can't access providers from services or tests without a context","Runtime exceptions for missing providers (no compile-time safety)","Not suitable for complex state flows — no event/state pattern, no concurrency control"],bestFor:"Small apps, simple DI needs, or teams that want the simplest possible setup.",authorExperience:"Provider is what we used at iStoria before migrating to BLoC. It works well until the app has 10+ screens with complex state — then the lack of structure creates inconsistency.",popularity:"6k+ likes on pub.dev"},{name:"get",pubUrl:"https://pub.dev/packages/get",oneLiner:"All-in-one framework: state management, DI, navigation, and utilities in one package.",score:5,strengths:["Fastest setup of any option — one package covers everything","No BuildContext required for navigation or state access","Gentle learning curve for beginners"],tradeoffs:["Uses global singletons and replaces standard Flutter APIs — anti-pattern","Tight coupling — using GetX for state locks you into GetX for navigation","Controversial in the community; many companies ban it","Breaking changes between major versions"],bestFor:"Prototypes and MVPs. Not recommended for production apps with long lifespans.",authorExperience:"We deliberately chose BLoC over GetX at iStoria because GetX's global state makes large codebases harder to reason about, not easier. I would not use it for any app expected to live more than a year.",popularity:"5k+ likes on pub.dev"}],faqs:[{q:"Which Flutter state management package should I choose in 2026?",a:"For production apps: flutter_bloc (or Cubit for simpler features). For compile-time safety: Riverpod. For small apps: Provider. Avoid GetX for production. The best choice depends on your team's experience and the app's complexity — see our BLoC vs Riverpod comparison."},{q:"Is flutter_bloc still the best choice for large Flutter apps?",a:"Yes for teams that need strict event-driven architecture and consistency across 60+ modules. Riverpod is a strong alternative for teams that prioritize compile-time safety. Both scale to millions of users."}]},{slug:"pdf",title:"Best Flutter PDF Packages",seoTitle:"Best Flutter PDF Packages (2026)",description:"The best Flutter PDF packages for viewing, generating, and editing PDFs — ranked by a Flutter package author who built the most popular cached PDF viewer.",category:"PDF",date:"2026-08-10",dateModified:"2026-08-10",intro:`PDF handling in Flutter splits into three needs: **viewing** (rendering PDFs from URLs, assets, or files), **generating** (creating PDFs from data), and **editing** (filling forms, annotating). Each has different packages.

This directory is evaluated by Abdelrahman Saed — the author of flutter_cached_pdfview, one of the most popular PDF viewing packages for Flutter (134+ stars, 57K+ downloads / 30 days). The evaluations are based on real production use at iStoria and across client projects.`,packages:[{name:"flutter_cached_pdfview",pubUrl:"https://pub.dev/packages/flutter_cached_pdfview",oneLiner:"Native PDF viewer with on-device caching, offline support, and URL/asset/file sources — zero-config defaults.",score:9,strengths:["Cached by default — first download, then served from disk on every subsequent open","Offline-safe — previously opened PDFs work with no network","One API for URL, asset, and file path sources","Password-protected PDF support, gesture zoom, progress placeholder","Small footprint — leans on native renderers, no bundled PDF engine"],tradeoffs:["Delegates to flutter_pdfview for rendering (dependency)","Android API 20+ / iOS 11+ minimum"],bestFor:"Any app that needs to display remote PDFs with caching and offline support.",authorExperience:"I built this package at iStoria after solving the same PDF caching problem across multiple projects. The design goal was to make the right behavior — cached, offline-capable, native rendering — the default in a few lines of code.",popularity:"501+ likes, 134+ stars, 57K+ downloads / 30 days"},{name:"syncfusion_flutter_pdfviewer",pubUrl:"https://pub.dev/packages/syncfusion_flutter_pdfviewer",oneLiner:"Full-featured commercial PDF viewer with form filling, annotations, bookmarks, and search.",score:8.5,strengths:["Most feature-rich PDF viewer for Flutter — annotations, form filling, bookmarks, search","Cross-platform rendering (same quality on iOS, Android, web, desktop)","Commercial support available"],tradeoffs:["Community license required for businesses (free for individuals and small companies)","Larger package size than lightweight alternatives"],bestFor:"Apps that need advanced PDF features like annotation, form filling, or text search.",authorExperience:"I evaluated Syncfusion before building flutter_cached_pdfview. It is excellent for document-heavy apps (e-signature, legal, healthcare), but overkill for simple viewing needs.",popularity:"1k+ likes on pub.dev"},{name:"pdf",pubUrl:"https://pub.dev/packages/pdf",oneLiner:"Generate PDFs from Flutter widgets — render widgets to PDF documents programmatically.",score:8.5,strengths:["Generate PDFs entirely in Dart — no native dependencies","Full control over layout, fonts, images, and vector graphics","Works on all platforms including web"],tradeoffs:["You build the PDF layout manually (no widget-to-PDF magic)","Complex documents require significant layout code"],bestFor:"Generating invoices, reports, tickets, certificates, or any structured PDF document from data.",authorExperience:"We use the pdf package at iStoria to generate completion certificates for learners. The Dart-only rendering is reliable across platforms.",popularity:"2k+ likes on pub.dev"},{name:"flutter_pdfview",pubUrl:"https://pub.dev/packages/flutter_pdfview",oneLiner:"Lightweight native PDF viewer for iOS and Android — the rendering engine behind flutter_cached_pdfview.",score:7,strengths:["Direct native rendering via platform PDF components","Small footprint — no bundled PDF engine","Simple API for basic viewing"],tradeoffs:["No built-in caching — re-downloads on every open unless you add your own","No offline support out of the box","Limited configuration options compared to full-featured viewers"],bestFor:"Apps that need basic PDF viewing with their own caching layer.",authorExperience:"flutter_pdfview is the rendering layer inside flutter_cached_pdfview. If you need just the viewer without caching, it works well. For most apps, flutter_cached_pdfview wraps it with the right defaults.",popularity:"600+ likes on pub.dev"}],faqs:[{q:"What is the best Flutter PDF viewer?",a:"For most apps: flutter_cached_pdfview (caching and offline support by default). For advanced features (annotations, forms, search): syncfusion_flutter_pdfviewer. For generating PDFs: the pdf package."}]},{slug:"offline-data",title:"Best Flutter Offline & Local Storage Packages",seoTitle:"Best Flutter Offline Storage Packages (2026)",description:"The best Flutter packages for offline data, local databases, and sync — evaluated by a Lead Mobile Engineer building offline-first apps at 6M+ user scale.",category:"Data & Storage",date:"2026-08-10",dateModified:"2026-08-31",intro:`Offline data is the backbone of a great mobile experience. The packages below handle three layers: **local databases** (structured storage), **key-value stores** (simple persistence), and **sync engines** (keeping local and server data in sync).

At iStoria (6M+ users), we use **Drift + PowerSync** for structured offline-first data and **Hive** for the offline write queue. Every read is local; the server syncs in the background.`,packages:[{name:"drift",pubUrl:"https://pub.dev/packages/drift",oneLiner:"Reactive, type-safe SQLite ORM with code generation and stream-based reactive queries.",score:9.5,strengths:["Type-safe queries — compiler catches schema mismatches","Reactive streams — watch() auto-updates the UI when rows change","Code generation — schema changes produce updated types automatically","Migration support with versioned schema helpers","Pairs perfectly with PowerSync for offline-first sync"],tradeoffs:["Code generation step adds build time","Learning curve for DAOs, companions, and custom queries"],bestFor:"Any app with structured local data that needs type-safe queries and reactive updates.",authorExperience:"Drift is the local data layer at iStoria. Every read of user progress, chapters, and streaks comes from Drift. When PowerSync updates a row, Drift's stream emits a new value and the UI rebuilds — no manual invalidation.",popularity:"3k+ likes on pub.dev"},{name:"isar",pubUrl:"https://pub.dev/packages/isar",oneLiner:"Super-fast NoSQL database for Flutter with type-safe queries and cross-platform support.",score:8.5,strengths:["Extremely fast — built in Rust, optimized for Flutter","NoSQL model — flexible schema without migrations","Type-safe queries via code generation","Reactive queries (watch)"],tradeoffs:["NoSQL means no SQL — complex joins and aggregations are harder","Smaller ecosystem than Drift/sqflite","Still maturing (Isar 4.x in development)"],bestFor:"Apps that need fast local storage with flexible schemas and don't need relational queries.",authorExperience:"I have not used Isar in production (we chose Drift for its relational model and PowerSync compatibility), but benchmarks show it is faster than Hive for large datasets.",popularity:"1k+ likes on pub.dev"},{name:"hive",pubUrl:"https://pub.dev/packages/hive",oneLiner:"Lightning-fast key-value database written in pure Dart — no native dependencies.",score:8,strengths:["Extremely fast — pure Dart, no native code","Simple key-value API — no SQL, no migrations","Type-safe with generated adapters","Works on all platforms including web"],tradeoffs:["Key-value only — no relational queries, joins, or complex filtering","No reactive streams (must poll or wrap manually)","Not suited for large relational datasets"],bestFor:"Simple key-value storage, offline write queues, caching, and settings.",authorExperience:"We use Hive at iStoria for the offline write queue — a Dio interceptor backed by a Hive box that captures writes made while offline and replays them on reconnect. Hive is fast enough that the queue adds zero perceptible latency.",popularity:"4k+ likes on pub.dev"},{name:"powersync",pubUrl:"https://pub.dev/packages/powersync",oneLiner:"Sync engine that keeps a local SQLite database in sync with a Postgres backend in real time.",score:9,strengths:["Automatic sync between Postgres and local SQLite","Selective per-user sync via sync rules","Conflict resolution built-in (last-write-wins default)","Reactive — pairs with Drift streams for auto-updating UI","Scales to millions of users"],tradeoffs:["Postgres-only backend required","Self-hosting the PowerSync Service adds infrastructure","Schema migrations are view-based (different from standard Drift migrations)"],bestFor:"Offline-first apps with a Postgres backend that need automatic sync and conflict resolution.",authorExperience:"PowerSync is the sync engine at iStoria. It streams changes between the local Drift database and Postgres, with selective per-key sync for 6M+ accounts. The UI never awaits a fetch to render — PowerSync reconciles in the background.",popularity:"500+ likes on pub.dev"}],faqs:[{q:"Should I use Drift or Hive for local storage?",a:"Drift for structured, relational data (users, posts, orders). Hive for key-value storage (settings, caches, queues). At iStoria, we use both — Drift for structured data, Hive for the offline write queue."},{q:"How do I sync local data with a server in Flutter?",a:"Use PowerSync if your backend is Postgres — it handles sync, conflict resolution, and selective replication automatically. For non-Postgres backends, you will need to build a custom sync layer (Dio interceptors, background workers, conflict markers)."}]},{slug:"networking",title:"Best Flutter Networking Packages",seoTitle:"Best Flutter Networking Packages (2026)",description:"The best Flutter packages for HTTP networking, API clients, and request management — ranked by a Lead Mobile Engineer building apps at 6M+ user scale.",category:"Networking",date:"2026-08-10",dateModified:"2026-08-31",intro:`Networking is the most common integration point in any Flutter app. The packages below handle HTTP requests, API client construction, and request orchestration.

The evaluation criteria: **reliability** (interceptors, retries, error handling), **API ergonomics** (how clean is the request/response cycle?), and **ecosystem** (plugins, community, documentation).`,packages:[{name:"dio",pubUrl:"https://pub.dev/packages/dio",oneLiner:"Powerful HTTP client with interceptors, global configuration, form data, and request cancellation.",score:9.5,strengths:["Interceptor system — auth token refresh, logging, offline queuing, retry logic","Global configuration — base URL, headers, timeouts in one place","FormData support — multipart file uploads without extra packages","Rich ecosystem — dio_smart_retry, dio_cache_interceptor, dio_firebase_performance_plus","Request cancellation via CancelToken"],tradeoffs:["Larger than the http package — more API surface to learn","Some community plugins are unmaintained"],bestFor:"Any production app that needs interceptors, auth token management, or request orchestration.",authorExperience:"Dio is our HTTP client at iStoria. The interceptor system powers the offline write queue (a custom Dio interceptor backed by Hive), auth token refresh, Firebase Performance monitoring (via dio_firebase_performance_plus, a package I authored), and retry logic.",popularity:"6k+ likes on pub.dev"},{name:"http",pubUrl:"https://pub.dev/packages/http",oneLiner:"Dart's official, lightweight HTTP client — simple, composable, no extra dependencies.",score:7.5,strengths:["Official Dart team package — maintained and stable","Zero learning curve — simple function calls (get, post, put, delete)","No interceptors to learn — you compose middleware yourself","Small footprint, no extra dependencies"],tradeoffs:["No interceptor system — auth, logging, retry must be hand-wired","No global configuration — each call needs full URL and headers","No FormData or multipart support (need http_parser)"],bestFor:"Simple apps with few API calls, or teams that want zero-complexity HTTP.",authorExperience:"The http package works for simple apps but does not scale. Once you need interceptors (auth refresh, logging, caching, offline queuing), Dio is the better choice.",popularity:"3k+ likes on pub.dev"},{name:"retrofit",pubUrl:"https://pub.dev/packages/retrofit",oneLiner:"Type-safe HTTP client generator using annotations — define API interfaces, get type-safe calls.",score:8,strengths:["Type-safe API definitions via annotations","Auto-generated request/response serialization","Built on Dio — inherits interceptors and configuration","Reduces boilerplate for apps with many API endpoints"],tradeoffs:["Code generation adds a build step","Generated code can be hard to debug","Less flexible than raw Dio for custom request logic"],bestFor:"Apps with many REST endpoints that want type-safe API clients with minimal boilerplate.",authorExperience:"We evaluated retrofit at iStoria but chose raw Dio with repository-pattern wrappers because our API needs (GraphQL + REST + offline queuing) are too custom for annotation-based generation.",popularity:"1k+ likes on pub.dev"}],faqs:[{q:"Should I use Dio or http in Flutter?",a:"Use Dio for any production app — the interceptor system alone (auth refresh, logging, caching, retry) is worth it. Use http for prototypes or apps with fewer than 5 API endpoints. See our Dio vs http comparison."}]},{slug:"ci-cd",title:"Best Flutter CI/CD & Automation Tools",seoTitle:"Best Flutter CI/CD Tools (2026)",description:"The best CI/CD and automation tools for Flutter — GitHub Actions, Codemagic, Fastlane — ranked by a Lead Mobile Engineer who cut the release cycle 75%.",category:"CI/CD",date:"2026-08-10",dateModified:"2026-08-10",intro:`CI/CD for Flutter is about turning a four-week release cycle into a weekly one without lowering the crash-free bar. The tools below handle building, testing, signing, and deploying Flutter apps to both stores.

At iStoria, 14 GitHub Actions workflows + Fastlane for store deployment cut our release cycle 75% (four weeks to one) while holding 99.9% crash-free across 350+ releases.`,packages:[{name:"github_actions",pubUrl:"https://docs.github.com/en/actions",oneLiner:"GitHub's built-in CI/CD platform — unlimited workflows for public repos, generous limits for private.",score:9.5,strengths:["Free for public repos; generous free tier for private","Tightest Git integration — no webhook setup, runs on push/PR/label","Massive marketplace of pre-built actions","Matrix builds — test on iOS + Android + web in parallel","Self-hosted runners for macOS (needed for iOS builds)"],tradeoffs:["macOS runners are more expensive than Linux","iOS code signing requires manual setup (fastlane match, App Store Connect API key)","Workflow YAML can get complex for large pipelines"],bestFor:"Any team that uses GitHub — it is the default choice and the one we use at iStoria.",authorExperience:"All 14 CI/CD workflows at iStoria run on GitHub Actions. Beyond building and deploying, we use Actions for repository hygiene: auto-rebase PRs, detect merge conflicts, clean stale branches, auto-fill Jira metadata, and generate weekly engineering summaries. The repo is self-driving.",popularity:"Industry standard"},{name:"codemagic",pubUrl:"https://codemagic.io",oneLiner:"Dedicated CI/CD platform built for mobile — first-class Flutter support with pre-configured build environments.",score:8.5,strengths:["Zero-configuration Flutter builds — detects the project and sets up the environment","Built-in iOS code signing (no manual certificate management)","Free for small teams (500 build minutes/month)","Faster than self-configured GitHub Actions for iOS builds"],tradeoffs:["Paid plans are expensive at scale","Less flexible than GitHub Actions for custom workflow logic","Vendor lock-in — workflows are Codemagic-specific"],bestFor:"Teams that want a turnkey Flutter CI/CD setup without configuring iOS signing and build environments.",authorExperience:"We used Codemagic at iStoria before migrating to GitHub Actions. It is excellent for getting started — zero configuration, Flutter-first. We switched because GitHub Actions gave us more flexibility for the self-driving repo workflows.",popularity:"Popular in Flutter community"},{name:"fastlane",pubUrl:"https://fastlane.tools",oneLiner:"Automation tool for iOS and Android deployment — screenshots, beta distribution, and App Store / Play Store releases.",score:8.5,strengths:["Industry standard for store deployment","Handles iOS code signing (match), screenshots, and metadata","Works alongside any CI/CD platform (GitHub Actions, Codemagic, Bitrise)","Large plugin ecosystem"],tradeoffs:["Ruby-based — adds a Ruby dependency to a Flutter project","Setup is complex (Fastfile, Appfile, Matchfile, lanes)","Slower than native platform CLIs for simple deployments"],bestFor:"Store deployment automation — uploading to App Store Connect and Google Play with metadata and screenshots.",authorExperience:"We use Fastlane at iStoria for the final store upload step within GitHub Actions workflows. Fastlane handles screenshots, metadata, and the actual upload to both stores.",popularity:"Industry standard"}],faqs:[{q:"Should I use GitHub Actions or Codemagic for Flutter CI/CD?",a:"GitHub Actions if you want maximum flexibility and already use GitHub. Codemagic if you want a turnkey setup without configuring iOS signing. At iStoria, we switched from Codemagic to GitHub Actions for the flexibility. See our GitHub Actions vs Codemagic comparison."}]},{slug:"testing",title:"Best Flutter Testing Packages",seoTitle:"Best Flutter Testing Packages (2026)",description:"The best Flutter testing packages for unit tests, widget tests, and integration tests — ranked by a Lead Mobile Engineer holding 99.9% crash-free at scale.",category:"Testing",date:"2026-08-10",dateModified:"2026-08-31",intro:`Testing in Flutter has three levels: **unit tests** (pure logic), **widget tests** (single widget rendering), and **integration tests** (full app flows). The packages below handle each level.

The evaluation: **test speed** (how fast does the suite run?), **API ergonomics** (how readable are tests?), and **CI integration** (how easy is it to run in a pipeline?).`,packages:[{name:"flutter_test",pubUrl:"https://api.flutter.dev/flutter/flutter_test/flutter_test-library.html",oneLiner:"Flutter's built-in testing framework — unit tests, widget tests, and golden tests.",score:9,strengths:["Built into Flutter — no extra dependency","Widget testing with WidgetTester — find, pump, and verify widgets","Golden tests for visual regression","Mock dependencies via DI (no mocking framework needed with Clean Architecture)"],tradeoffs:["Widget tests are slow for large widget trees","Golden tests are flaky across platforms (font rendering differences)","No network mocking — you need mocktail or http_mock_adapter"],bestFor:"Every Flutter app — this is the baseline testing framework.",authorExperience:"We use flutter_test for all unit and widget tests at iStoria. With BLoC, every state transition is a testable unit — no widget tree needed for business logic tests.",popularity:"Built into Flutter"},{name:"mocktail",pubUrl:"https://pub.dev/packages/mocktail",oneLiner:"Dart mocking library with a clean, null-safe API — no code generation required.",score:8.5,strengths:["No code generation — define mocks at runtime","Clean API — when(() => mock.method()).thenReturn(result)","Null-safe, Dart 3 compatible","Lightweight — no build step"],tradeoffs:["Runtime mock generation has a small performance cost","Less type-safe than code-generated mocks (mockito with build_runner)"],bestFor:"Mocking repository contracts and external services in unit and widget tests.",authorExperience:"We use mocktail at iStoria for testing repository implementations. The Clean Architecture repository contracts make mocking trivial — each test injects a mocktail-mocked data source.",popularity:"2k+ likes on pub.dev"},{name:"patrol",pubUrl:"https://pub.dev/packages/patrol",oneLiner:"Integration testing framework with native OS control — interact with iOS and Android permissions and native UI.",score:8.5,strengths:["Native UI interaction — handle permission dialogs, notifications, system sheets","Faster than Flutter's integration_test","Custom finders for native and Flutter widgets","Works in CI without physical devices"],tradeoffs:["Setup requires native configuration on both platforms","Slower than unit/widget tests — only for critical flows","Still maturing — API changes between versions"],bestFor:"End-to-end integration tests that need to interact with native OS elements (permissions, notifications, deep links).",authorExperience:"We use Patrol at iStoria for testing the critical user journey: install → onboarding → first lesson → subscription flow. The native permission handling is the key advantage over integration_test.",popularity:"1k+ likes on pub.dev"},{name:"maestro",pubUrl:"https://maestro.mobile.dev",oneLiner:"Mobile UI testing framework with YAML-based test definitions — write tests without code.",score:8,strengths:["YAML-based tests — readable by non-engineers (QA, PMs)","Cross-platform — same test runs on iOS and Android","Native interaction handling built-in","Fast execution — optimized for CI"],tradeoffs:["YAML limits complex test logic","Less integration with Dart code — tests are external","Vendor-hosted CI is a paid product"],bestFor:"Teams that want QA-friendly end-to-end tests without writing Dart code.",authorExperience:"We evaluated Maestro alongside Patrol at iStoria. Patrol won because it integrates with our Dart codebase — we can share test data, configuration, and helpers between widget and integration tests.",popularity:"Growing rapidly"}],faqs:[{q:"What testing strategy should I use for Flutter?",a:"Unit tests for business logic (BLoC state transitions, repository methods). Widget tests for individual widgets. Integration tests (Patrol) for the critical user journey only. See our Flutter Testing Strategy guide."}]},{slug:"animation",title:"Best Flutter Animation Packages",seoTitle:"Best Flutter Animation Packages (2026)",description:"The best Flutter animation packages for smooth, performant, and complex animations — from Lottie to Rive to flutter_animate.",category:"Animation",date:"2026-08-10",dateModified:"2026-08-10",intro:"Animation in Flutter ranges from built-in ImplicitAnimaton widgets (AnimatedContainer, AnimatedOpacity) to complex physics-based animations. The packages below handle the cases where built-in widgets aren't enough.",packages:[{name:"lottie",pubUrl:"https://pub.dev/packages/lottie",oneLiner:"Render After Effects animations exported as JSON — lightweight, scalable, and designer-friendly.",score:9,strengths:["Designer-friendly — animations created in After Effects, exported as JSON","Lightweight — JSON files are small, no video files","Loop, speed, and frame control via code","Cross-platform — works on iOS, Android, web"],tradeoffs:["Not all After Effects features are supported","Complex animations can have rendering performance issues"],bestFor:"Designer-created animations (onboarding, empty states, celebrations, loading indicators).",authorExperience:"We use Lottie at iStoria for celebration animations when learners complete a level. Designers create the animations in After Effects; we render them with the Lottie package.",popularity:"2k+ likes on pub.dev"},{name:"rive",pubUrl:"https://pub.dev/packages/rive",oneLiner:"Interactive vector animations with state machines — animations that respond to user input and state.",score:9,strengths:["State machine animations — transition between animation states based on input","Vector-based — infinitely scalable, tiny file sizes","Rive editor for designers (free, web-based)","Runs on the GPU — excellent performance"],tradeoffs:["Learning curve for the Rive editor and state machine model","Different from traditional frame-based animation"],bestFor:"Interactive animations — onboarding mascots, game-like UI, state-driven character animations.",authorExperience:"We evaluated Rive for the iStoria mascot animations. It excels at interactive, state-driven animations that go beyond simple loops. We ultimately chose Lottie for our use case (simpler designer workflow), but Rive is the better choice for interactive characters.",popularity:"1k+ likes on pub.dev"},{name:"flutter_animate",pubUrl:"https://pub.dev/packages/flutter_animate",oneLiner:"Declarative animation API — chain effects with a fluent builder pattern.",score:8.5,strengths:["Declarative API — .animate().fadeIn().slide() chains cleanly","No AnimationController boilerplate","Built-in effects: fade, slide, scale, rotate, shimmer, blur","Staggered animations across lists"],tradeoffs:["Less control than manual AnimationController for physics-based animations","Performance overhead for complex chains on low-end devices"],bestFor:"UI entrance animations, list item stagger effects, and any declarative animation that doesn't need physics.",authorExperience:"We use flutter_animate at iStoria for section entrance animations on the homepage and article pages. The declarative chain is far cleaner than manual AnimationController code.",popularity:"1k+ likes on pub.dev"}],faqs:[{q:"Should I use Lottie or Rive for Flutter animations?",a:"Lottie for designer-created looping animations (celebrations, loading, empty states). Rive for interactive, state-driven animations (characters, onboarding flows, games). Both are excellent; the choice depends on whether your animation needs to respond to user input."}]},{slug:"navigation",title:"Best Flutter Navigation Packages",seoTitle:"Best Flutter Navigation Packages (2026)",description:"The best Flutter navigation packages — go_router, auto_route, and Navigator 2.0 — for declarative, type-safe, and deep-linkable routing.",category:"Navigation",date:"2026-08-10",dateModified:"2026-08-10",intro:"Navigation in Flutter moved from imperative Navigator 1.0 (push/pop) to declarative Navigator 2.0 (pages/configuration). The packages below make Navigator 2.0 usable with clean APIs.",packages:[{name:"go_router",pubUrl:"https://pub.dev/packages/go_router",oneLiner:"Official Flutter team declarative routing package — URL-based, deep-linkable, redirect-aware.",score:9,strengths:["Official Flutter team package — first-class support","Declarative route configuration with URL paths","Deep linking — map URLs to screens automatically","Redirect guards — protect routes based on auth state","ShellRoute — shared layout (bottom nav, drawer) across nested routes"],tradeoffs:["Less type-safe than auto_route (paths are strings)","Deep linking configuration can get complex for large apps"],bestFor:"Any app that needs declarative routing, deep linking, or web support.",authorExperience:"At iStoria, we use Navigator 1.0 (push/pop) with named routes because our routing needs are straightforward (140+ routes, but no deep linking). For new apps, go_router is the default I recommend.",popularity:"3k+ likes on pub.dev"},{name:"auto_route",pubUrl:"https://pub.dev/packages/auto_route",oneLiner:"Type-safe declarative routing with code generation — type-safe parameters and guards.",score:8.5,strengths:["Type-safe route parameters — compiler catches wrong types","Code-generated router — no string paths","Guards for auth/role-based route protection","Nested navigation with tab support"],tradeoffs:["Code generation adds a build step","Learning curve for annotations and generated code","Less official backing than go_router"],bestFor:"Large apps with many routes that need type safety and complex navigation graphs.",authorExperience:"I evaluated auto_route for iStoria. The type-safe parameters are excellent, but we stayed with named routes because 140+ routes were already wired. For a new large app, auto_route would be my choice.",popularity:"1k+ likes on pub.dev"}],faqs:[{q:"Should I use go_router or Navigator 1.0?",a:"go_router for any app that needs deep linking, web support, or declarative routing. Navigator 1.0 (push/pop with named routes) is fine for apps with simple, non-deep-linkable navigation. go_router is the Flutter team's recommendation for new apps."}]},{slug:"dependency-injection",title:"Best Flutter Dependency Injection Packages",seoTitle:"Best Flutter DI Packages (2026)",description:"The best Flutter dependency injection packages — get_it, injectable, Provider — ranked by a Lead Mobile Engineer at 6M+ user scale.",category:"Dependency Injection",date:"2026-08-10",dateModified:"2026-08-31",intro:"Dependency injection in Flutter has two camps: **service locators** (get_it — resolve types by key) and **widget-tree DI** (Provider — resolve types through the widget tree context). The packages below serve both approaches.",packages:[{name:"get_it",pubUrl:"https://pub.dev/packages/get_it",oneLiner:"Service locator for Dart — register types at startup, resolve them anywhere without BuildContext.",score:9,strengths:["No BuildContext dependency — works in services, tests, and isolates","Simple registration — registerSingleton, registerFactory, registerLazySingleton","Lightweight — no code generation required","Battle-tested at scale"],tradeoffs:["Runtime errors for missing registrations (injectable mitigates this)","Service locator anti-pattern — some teams prefer constructor injection"],bestFor:"Registering services, repositories, and API clients that need to be accessible outside the widget tree.",authorExperience:"We use get_it at iStoria for all service registration. Combined with injectable, it auto-wires dependencies at 60+ modules without manual registration errors.",popularity:"3k+ likes on pub.dev"},{name:"injectable",pubUrl:"https://pub.dev/packages/injectable",oneLiner:"Code-generated dependency injection on top of get_it — annotate classes, get auto-wired registration.",score:8.5,strengths:["Compile-time dependency wiring — no missing registrations at runtime","Annotate classes with @Injectable, @LazySingleton, @Singleton","Generated registration file is always up to date","Works with environment-specific registrations (dev, staging, production)"],tradeoffs:["Code generation adds a build step","Generated code can be hard to debug","Learning curve for annotations and environments"],bestFor:"Apps with 10+ services that want compile-time safety for dependency registration.",authorExperience:"injectable + get_it is our DI stack at iStoria. Every service, repository, and data source is annotated; injectable generates the registration; get_it resolves at runtime. Zero manual wiring across 60+ modules.",popularity:"1k+ likes on pub.dev"},{name:"provider",pubUrl:"https://pub.dev/packages/provider",oneLiner:"InheritedWidget wrapper for widget-tree-scoped dependency injection and simple state.",score:7,strengths:["Simplest DI story — wrap widgets in Provider, resolve via context","Officially recommended by the Flutter team","Works for both DI and simple state management"],tradeoffs:["BuildContext-dependent — can't resolve from services or tests","Runtime exceptions for missing providers","Not suitable for services that need to outlive the widget tree"],bestFor:"Small apps, or widget-scoped dependencies (theme, locale, feature flags).",authorExperience:"Provider works for small apps but doesn't scale. At iStoria, services need to be accessible from background tasks and tests — that requires get_it, not Provider.",popularity:"6k+ likes on pub.dev"}],faqs:[{q:"Should I use get_it or Provider for dependency injection?",a:"get_it (with injectable) for services that need to be accessible outside the widget tree. Provider for widget-scoped dependencies (theme, locale). Many apps use both — get_it for services, Provider for UI-scoped state."}]},{slug:"monetization",title:"Best Flutter Monetization & IAP Packages",seoTitle:"Best Flutter Monetization Packages (2026)",description:"The best Flutter packages for subscriptions, in-app purchases, and ads — ranked by a Lead Mobile Engineer monetizing a 6M+ user app.",category:"Monetization",date:"2026-08-10",dateModified:"2026-12-08",intro:"Monetization in Flutter splits into **subscriptions/IAP** (RevenueCat, in_app_purchase) and **ads** (Google Mobile Ads). For subscription apps, RevenueCat is the de facto standard — it handles the cross-platform receipt validation, paywall AB testing, and entitlement management that Apple and Google make painful.",packages:[{name:"purchases_flutter",pubUrl:"https://pub.dev/packages/purchases_flutter",oneLiner:"RevenueCat SDK — cross-platform subscription management with receipt validation, entitlements, and A/B testing.",score:9.5,strengths:["Cross-platform IAP — one API for App Store and Google Play","Server-side receipt validation — no client-side cracking","Entitlements system — manage premium access across platforms","Paywall A/B testing — test pricing, trials, and offers remotely","Web dashboard for revenue analytics and cohort tracking"],tradeoffs:["Revenue share: free under $2.5K monthly tracked revenue, then 1% of it (store and web)","External dependency for a critical revenue path"],bestFor:"Any subscription app. RevenueCat is the standard for Flutter IAP.",authorExperience:"RevenueCat is our subscription engine at iStoria (6M+ users). We run constant paywall A/B tests — family plans, returning-user redesigns, trial and pricing variants — all managed from the RevenueCat dashboard. The cross-platform entitlement system means iOS and Android share the same subscription state.",popularity:"2k+ likes on pub.dev"},{name:"in_app_purchase",pubUrl:"https://pub.dev/packages/in_app_purchase",oneLiner:"Flutter team's official IAP plugin — direct App Store and Google Play integration without a third party.",score:7,strengths:["Official Flutter team plugin — maintained, stable","No revenue share — you keep 100% of your earnings","Direct access to platform billing APIs"],tradeoffs:["You handle receipt validation yourself (server-side, complex)","No built-in entitlement management","No paywall A/B testing — build your own","Cross-platform edge cases are your responsibility"],bestFor:"Apps that want zero vendor dependency and have the engineering resources to handle validation and entitlements.",authorExperience:"We evaluated in_app_purchase before choosing RevenueCat. The receipt validation, entitlement management, and paywall testing that RevenueCat provides for free would have taken months to build and maintain ourselves.",popularity:"2k+ likes on pub.dev"},{name:"google_mobile_ads",pubUrl:"https://pub.dev/packages/google_mobile_ads",oneLiner:"Google AdMob SDK for Flutter — banner, interstitial, rewarded, and native ads.",score:7.5,strengths:["Official Google package — first-party support","All ad formats: banner, interstitial, rewarded, native","AdMob mediation — integrate multiple ad networks"],tradeoffs:["AdMob account and policy compliance required","Native ad integration is complex on both platforms","Revenue depends heavily on audience geography"],bestFor:"Free apps that monetize through ads, or freemium apps with ad-supported tiers.",authorExperience:"We use AdMob at iStoria as a secondary revenue stream for non-subscribed users. The integration is straightforward for banner and rewarded ads; native ads require more platform-specific work.",popularity:"2k+ likes on pub.dev"}],faqs:[{q:"Should I use RevenueCat or in_app_purchase?",a:"RevenueCat for any subscription app — the receipt validation, entitlements, and paywall testing are worth the revenue share. in_app_purchase if you want zero vendor dependency and have the resources to build and maintain validation yourself. See our RevenueCat vs Stripe comparison for the broader monetization landscape."}]},{slug:"analytics",title:"Best Flutter Analytics Packages",seoTitle:"Best Flutter Analytics Packages (2026)",description:"The best Flutter analytics packages — PostHog, Firebase Analytics, Amplitude — for product analytics, crash reporting, and user tracking at scale.",category:"Analytics",date:"2026-08-10",dateModified:"2026-08-10",intro:"Analytics in Flutter typically involves multiple tools: product analytics (user behavior, funnels), crash reporting (Sentry, Crashlytics), and attribution (Adjust, AppsFlyer). The packages below cover the main categories.",packages:[{name:"posthog",pubUrl:"https://pub.dev/packages/posthog",oneLiner:"Open-source product analytics — event tracking, session replay, feature flags, and A/B testing in one platform.",score:9,strengths:["All-in-one: analytics, session replay, feature flags, A/B testing","Open-source — self-host or use cloud","Privacy-first — user data stays in your control","Generous free tier (1M events/month)"],tradeoffs:["Newer Flutter SDK than more established competitors","Self-hosting requires infrastructure"],bestFor:"Teams that want product analytics, feature flags, and session replay in one platform.",authorExperience:"bnsaed.com uses PostHog for web analytics (loaded lazily via idle callback). For iStoria, we use Firebase + Adjust for the deeper attribution and mobile-specific integrations.",popularity:"Growing rapidly"},{name:"firebase_analytics",pubUrl:"https://pub.dev/packages/firebase_analytics",oneLiner:"Google Analytics for Firebase — free, unlimited event tracking with deep Firebase and Google Ads integration.",score:8,strengths:["Free with unlimited events","Deep integration with Firebase ecosystem (Crashlytics, Remote Config, A/B testing)","Automatic event tracking (screen views, app opens)","Google Ads conversion import"],tradeoffs:["Google-owned — data lives in Google's infrastructure","Limited funnel and cohort analysis compared to dedicated analytics tools","Event naming conventions are restrictive (Google-defined events)"],bestFor:"Apps already in the Firebase ecosystem that want free, unlimited event tracking.",authorExperience:"We use Firebase Analytics at iStoria for baseline event tracking. It integrates cleanly with Firebase Crashlytics, Remote Config, and A/B testing. For deeper funnel analysis, we supplement with PostHog.",popularity:"3k+ likes on pub.dev"},{name:"amplitude",pubUrl:"https://pub.dev/packages/amplitude_flutter",oneLiner:"Product analytics with advanced funnel, cohort, and retention analysis — built for data teams.",score:8,strengths:["Advanced funnel and cohort analysis","User session replay","A/B testing and experiment tracking","Rich data export to data warehouses (BigQuery, Snowflake)"],tradeoffs:["Pricing scales with event volume — expensive for high-traffic apps","SDK is heavier than Firebase Analytics"],bestFor:"Data-driven teams that need advanced analytics and experiment tracking.",authorExperience:"We evaluated Amplitude for iStoria but chose PostHog + Firebase for the combination of open-source flexibility and Firebase ecosystem integration.",popularity:"500+ likes on pub.dev"}],faqs:[{q:"Which analytics package should I use for Flutter?",a:"Firebase Analytics for free baseline tracking (especially if you're already in the Firebase ecosystem). PostHog for open-source, all-in-one analytics with session replay and feature flags. Amplitude for advanced funnel and cohort analysis. Many apps use two: Firebase for baseline + a dedicated tool for deep analysis."}]},{slug:"forms-validation",title:"Best Flutter Forms & Validation Packages",seoTitle:"Best Flutter Forms Packages (2026)",description:"The best Flutter packages for forms, validation, and input handling — react_hook_form, flutter_form_builder, and more.",category:"Forms & Validation",date:"2026-08-10",dateModified:"2026-08-10",intro:"Forms in Flutter range from simple (a single TextField with a validator) to complex (multi-step forms with conditional fields, async validation, and cross-field dependencies). The packages below handle the complex cases.",packages:[{name:"react_hook_form",pubUrl:"https://pub.dev/packages/react_hook_form",oneLiner:"High-performance form management with hooks — minimal rebuilds, schema validation, and controller-free inputs.",score:8.5,strengths:["Minimal rebuilds — only the field that changes rebuilds, not the whole form","Schema validation with Zod integration","Controller-free — works with standard TextFormField without wrappers","Familiar API for React developers (same name, similar pattern)"],tradeoffs:["Hook-based API is different from Flutter's traditional Form/FormField pattern","Learning curve for teams not familiar with hooks"],bestFor:"Forms with many fields where rebuild performance matters.",authorExperience:"We use react_hook_form at bnsaed.com for the contact form. The minimal-rebuild model is a significant performance win for forms with 5+ fields.",popularity:"500+ likes on pub.dev"},{name:"flutter_form_builder",pubUrl:"https://pub.dev/packages/flutter_form_builder",oneLiner:"Framework for building forms with complex validation, conditional fields, and dynamic layouts.",score:8,strengths:["Rich set of pre-built form fields (date picker, rating, chip choice, etc.)","Conditional field visibility and dynamic form structure","Composable validators","Form state management and submission handling"],tradeoffs:["Opinionated — locks you into FormBuilder's widget hierarchy","Performance overhead for large forms (whole form rebuilds)"],bestFor:"Complex forms with many field types, conditional logic, and dynamic structure.",authorExperience:"We evaluated flutter_form_builder for iStoria's registration flow but built custom forms with react_hook_form for better control over rebuild performance.",popularity:"1k+ likes on pub.dev"}],faqs:[{q:"Should I use Flutter's built-in Form or a package?",a:"For simple forms (1-3 fields): use Flutter's built-in Form + FormField with validators. For complex forms (5+ fields, conditional logic, multi-step): use react_hook_form (performance) or flutter_form_builder (rich field types)."}]},{slug:"notifications",title:"Best Flutter Push Notification Packages",seoTitle:"Best Flutter Notification Packages (2026)",description:"The best Flutter packages for push notifications — firebase_messaging, onesignal, and local notifications — ranked by production experience.",category:"Notifications",date:"2026-08-10",dateModified:"2026-08-10",intro:"Push notifications in Flutter split into **remote push** (sent from a server via APNs/FCM) and **local notifications** (scheduled on-device). Most apps need both.",packages:[{name:"firebase_messaging",pubUrl:"https://pub.dev/packages/firebase_messaging",oneLiner:"Firebase Cloud Messaging client for Flutter — cross-platform push notifications via APNs and FCM.",score:8.5,strengths:["Free, unlimited push notifications","Cross-platform — one API for iOS (APNs) and Android (FCM)","Topic-based messaging — broadcast to user segments","Deep integration with Firebase ecosystem"],tradeoffs:["iOS setup requires APNs key configuration in Firebase Console","Background notification handling differs between iOS and Android","No built-in notification UI — you handle the display"],bestFor:"Any app that needs remote push notifications. FCM is the de facto standard.",authorExperience:"We use firebase_messaging at iStoria for daily streak reminders, new content notifications, and re-engagement campaigns. Topic-based segmentation lets us target learners by level, language, and activity.",popularity:"3k+ likes on pub.dev"},{name:"flutter_local_notifications",pubUrl:"https://pub.dev/packages/flutter_local_notifications",oneLiner:"Schedule and display local notifications — no server needed, works fully offline.",score:8.5,strengths:["Fully offline — no server, no FCM, no APNs","Scheduled notifications — daily, weekly, custom intervals","Rich notification styles — big text, big picture, inbox, media","Cross-platform — iOS and Android"],tradeoffs:["iOS notification scheduling has platform-specific limitations","Android notification channels require careful configuration","Complex setup for custom sounds and actions"],bestFor:"Scheduled reminders, daily streak notifications, calendar alerts, and any notification that doesn't need a server.",authorExperience:"We use flutter_local_notifications at iStoria for daily streak reminders that fire at the learner's preferred study time. The scheduling is entirely on-device — no server round-trip needed.",popularity:"3k+ likes on pub.dev"},{name:"onesignal",pubUrl:"https://pub.dev/packages/onesignal_flutter",oneLiner:"Full-featured push notification platform with segmentation, A/B testing, and analytics built-in.",score:7.5,strengths:["All-in-one platform — push, in-app messages, email, SMS","Visual dashboard for segmentation and scheduling","A/B testing for notification content","Analytics and delivery tracking"],tradeoffs:["Paid at scale (free up to 10K users)","External dependency for a critical communication channel","Less control than FCM for custom delivery logic"],bestFor:"Marketing teams that want a visual dashboard for push campaigns without engineering involvement.",authorExperience:"We chose firebase_messaging over OneSignal at iStoria because we needed programmatic control over notification targeting (integration with our user segmentation in the backend), not a visual dashboard.",popularity:"1k+ likes on pub.dev"}],faqs:[{q:"Should I use Firebase Cloud Messaging or OneSignal?",a:"FCM if you want free, unlimited push with programmatic control and Firebase integration. OneSignal if you want a visual dashboard for marketing campaigns, A/B testing, and analytics without engineering involvement. Many apps start with FCM and add OneSignal when the marketing team needs self-service."}]},{slug:"i18n",title:"Best Flutter Internationalization Packages",seoTitle:"Best Flutter i18n Packages (2026)",description:"The best Flutter internationalization and localization packages — flutter_localizations, easy_localization, and slang for multi-language apps.",category:"Internationalization",date:"2026-08-10",dateModified:"2026-08-10",intro:"Internationalization (i18n) in Flutter has improved significantly. The built-in flutter_localizations with ARB files is now good enough for most apps, but third-party packages offer simpler workflows for large translation sets.",packages:[{name:"easy_localization",pubUrl:"https://pub.dev/packages/easy_localization",oneLiner:"Simple internationalization with JSON translation files — change locale at runtime without rebuild.",score:8,strengths:["JSON-based translations — no ARB files, no code generation","Runtime locale switching — no app restart needed","Simple API: 'key'.tr(), 'Hello {name}'.tr(namedArgs: {'name': 'World'})","Pluralization and gender support"],tradeoffs:["JSON files are not the Flutter-recommended ARB format","Less tooling support than the official approach","Missing translations are silent (no compile-time check)"],bestFor:"Apps that want simple JSON-based translations without code generation.",authorExperience:"We use easy_localization at iStoria for 10+ languages. The JSON workflow is far simpler than ARB files for our translation team, and runtime locale switching is essential for our bilingual (Arabic/English) audience.",popularity:"2k+ likes on pub.dev"},{name:"slang",pubUrl:"https://pub.dev/packages/slang",oneLiner:"Type-safe i18n with code generation — compile-time checking for missing translations.",score:8.5,strengths:["Type-safe translations — compiler catches missing keys","Code generation — no runtime JSON parsing","Pluralization, gender, and nested keys with full type safety","Excellent Dart 3 integration (records, pattern matching)"],tradeoffs:["Code generation adds a build step","Learning curve for the slang configuration model"],bestFor:"Apps that want compile-time safety for translations.",authorExperience:"I have not used slang at iStoria (we chose easy_localization for its simpler JSON workflow), but the type-safe approach is superior for large translation sets.",popularity:"500+ likes on pub.dev"},{name:"flutter_localizations",pubUrl:"https://api.flutter.dev/flutter/flutter_localizations/flutter_localizations-library.html",oneLiner:"Flutter's built-in i18n with ARB files and the gen-l10n tool — the official approach.",score:7.5,strengths:["Built into Flutter — no extra dependency","Official tooling (gen-l10n, flutter gen-l10n)","ARB format supported by translation services (Crowdin, Lokalise)","Type-safe generated classes"],tradeoffs:["ARB files are verbose and error-prone for manual editing","Locale switching requires app rebuild in some cases","Less flexible than third-party alternatives for pluralization and interpolation"],bestFor:"Apps that want the official Flutter approach with no extra dependencies.",authorExperience:"The official approach works but is more ceremony than easy_localization for our translation workflow. For apps with 2-3 languages and a developer managing translations, the built-in is fine.",popularity:"Built into Flutter"}],faqs:[{q:"How do I handle RTL in Flutter?",a:"Flutter handles RTL automatically when you set the locale to an RTL language (Arabic, Hebrew). Use Directionality.of(context) to check the current direction, and use EdgeInsetsDirectional / MarginDirectional instead of EdgeInsets / Margin for direction-aware spacing. At iStoria, full RTL support was built into the design system from day one."}]},{slug:"dev-tools",title:"Best Flutter Developer Tools & Code Generation",seoTitle:"Best Flutter Dev Tools & Code Gen (2026)",description:"The best Flutter developer tools, code generators, and utilities — freezed, json_serializable, build_runner, and more.",category:"Developer Tools",date:"2026-08-10",dateModified:"2026-08-10",intro:"Developer tools and code generation packages are the productivity multipliers that make large Flutter codebases manageable. The packages below reduce boilerplate, enforce immutability, and automate the repetitive code that every app needs.",packages:[{name:"freezed",pubUrl:"https://pub.dev/packages/freezed",oneLiner:"Code generator for immutable data classes, unions, and deep copy — eliminates data class boilerplate.",score:9,strengths:["Immutable data classes with ==, hashCode, copyWith, and toString generated","Sealed unions — model success/error states type-safely","JSON serialization integration (with json_serializable)","Pattern matching support for Dart 3 sealed classes"],tradeoffs:["Code generation adds build time","Generated .freezed.dart files are large","Learning curve for annotations and unions"],bestFor:"Any app with data models that need immutability, copyWith, and JSON serialization.",authorExperience:"We use freezed at iStoria for all data models — entities, DTOs, and BLoC states. The generated copyWith and == alone save thousands of lines of boilerplate. The sealed union pattern for state classes (Loading, Success, Error) is particularly clean.",popularity:"3k+ likes on pub.dev"},{name:"json_serializable",pubUrl:"https://pub.dev/packages/json_serializable",oneLiner:"Generate type-safe JSON serialization and deserialization code from Dart classes.",score:9,strengths:["Type-safe fromJson/toJson — compiler catches type mismatches","Custom converters for non-standard types (DateTime, enums)","Works with freezed for complete data class generation","Battle-tested, Flutter ecosystem standard"],tradeoffs:["Code generation adds a build step","Generated code can conflict with manual serialization in edge cases"],bestFor:"Any app that parses JSON from APIs — which is every app.",authorExperience:"json_serializable + freezed is our data model stack at iStoria. Every API response model is annotated, generated, and type-safe end to end.",popularity:"3k+ likes on pub.dev"},{name:"clipboard_plus",pubUrl:"https://pub.dev/packages/clipboard_plus",oneLiner:"Flutter clipboard plugin with silent content-type detection on iOS — detects URLs, text, and images without the paste permission dialog.",score:7.5,strengths:["Silent clipboard detection on iOS — no paste permission prompt","Detects content type (URL, text, image) automatically","Cross-platform (iOS and Android)"],tradeoffs:["Niche use case — most apps don't need silent clipboard detection","iOS API limitations (reading vs detecting)"],bestFor:"Apps that need to detect clipboard content without triggering the iOS paste permission.",authorExperience:"I built clipboard_plus at iStoria to detect when learners copy a shareable link or code snippet without triggering the iOS paste dialog. The silent detection is the key feature — the paste permission prompt is a UX killer.",popularity:"100+ likes on pub.dev"},{name:"flutter_zoom_checker",pubUrl:"https://pub.dev/packages/flutter_zoom_checker",oneLiner:"iOS/Android display-zoom (UI scaling) detection plugin — works around Flutter framework issue #95421.",score:7,strengths:["Detects when iOS/Android display zoom is enabled","Simple API — boolean check","Works around a Flutter framework limitation"],tradeoffs:["Very niche — most apps don't need to detect display zoom","Framework fix would eventually make it obsolete"],bestFor:"Apps that need pixel-perfect layouts and break when the OS display zoom is enabled.",authorExperience:"I built flutter_zoom_checker to fix layout issues at iStoria when learners enabled iOS display zoom. The Flutter framework doesn't expose display zoom state; this plugin fills that gap.",popularity:"50+ likes on pub.dev"}],faqs:[{q:"What is the best code generation stack for Flutter?",a:"freezed + json_serializable + build_runner. This covers immutable data classes (with copyWith, ==, hashCode), JSON serialization, and the build pipeline. Add injectable for DI, and drift for database — both also use build_runner."}]}];export{t as c,e as g,a as p};
