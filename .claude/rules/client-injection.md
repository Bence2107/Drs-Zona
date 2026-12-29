---
paths:
  - "client/src/app/**/*.ts"
---

# Dependency injection in the client

All client code injects with `inject()` in field initialisers. There is no constructor injection left; do not bring it back.

## Pattern

```ts
export class PollVoteDialogComponent {
  readonly dialogRef = inject<MatDialogRef<PollVoteDialogComponent>>(MatDialogRef);
  readonly data = inject<PollDialogData>(MAT_DIALOG_DATA);
  private readonly pollService = inject(PollService);

  poll = this.data.poll;
}
```

- **Injected fields come first in the class.** Fields are initialised from top to bottom, so a field that uses `this.data` or `this.fb` above its `inject()` line fails the build, or reads `undefined` when the use is hidden in a method call.
- **`private readonly` by default.** Leave out `private` only when the template or another class uses the field. Strict templates fail the build otherwise.
- **Keep the type argument** for `MatDialogRef` and for tokens such as `MAT_DIALOG_DATA`. Without it the value loses its type. Do not cast with `any`.
- **Keep a constructor only for work that must run there**, such as an `effect()` or building a form. It takes no parameters. Delete it when it is empty.

## Where `inject()` may be called

Only while Angular creates the object: in a field initialiser, in the constructor, in a provider factory, or directly in the body of a functional guard or interceptor.

Anywhere else it throws NG0203 at runtime, and neither the build nor ESLint catches it:

- lifecycle hooks (`ngOnInit`), methods and event handlers
- `subscribe`, `pipe` operators, `then`, `setTimeout`, and code after an `await`

Inject into a field, or into a `const` at the top of the guard or interceptor, and use that inside the callback. `errorInterceptor` does this with `TranslocoService`.

`toSignal()`, `effect()` and `takeUntilDestroyed()` without arguments follow the same rule. In `ngOnInit`, use `takeUntilDestroyed(this.destroyRef)`, as `ArticleListComponent` does.

## Do not change these while editing injections

| What | Why |
| --- | --- |
| `providers: [StandingsStateService]` in `StandingsComponent` | The filters and the table share this instance, and it goes away with the page. Do not add `providedIn: 'root'` or provide it again in a child. |
| `{ skipSelf: true }` in `RichTextFieldComponent` | It finds the parent's form. Without it the editor is not connected to the form. |
| Provider order in `app.config.ts` | It decides the order of the interceptors. |
| `src/app/api/**` | Generated; it may use constructor injection. |

Changing how a class injects something must not change what it injects, its scope, or the order of its other fields.

## Tests

- Create classes with `TestBed`, never with `new`: `inject()` fails outside Angular.
- Replace a dependency in `providers` with `{ provide: PollService, useValue: ... }`. Do not assign to a component's private fields.
- A field named like the import it holds (`ALL_GP_ID = ALL_GP_ID`) can be `undefined` under Vitest, although the build is right. Give the field another name.

## Before you finish

1. `pnpm lint` shows no `@angular-eslint/prefer-inject` warning.
2. `pnpm test` and `pnpm build` pass. Open the page or dialog you changed as well, because NG0203 only shows at runtime.
