# AGENTS.md

`de.cuioss.jsf:cui-jsf-components`: a Jakarta Faces 4.1 (Jakarta EE 11) component library on MyFaces, styled with Bootstrap.

## Build and test

- Build: `./mvnw clean install`
- All tests: `./mvnw test`
- One test: `./mvnw test -pl <module> -Dtest=ClassName#methodName`
- One module: `./mvnw clean install -pl modules/cui-jsf-api`
- Coverage: `./mvnw -Pcoverage verify`
- Javadoc check: `./mvnw clean verify -Pjavadoc`
- Pre-commit: `./mvnw -Ppre-commit clean verify`

- The modules under `web-modules/` are built by `frontend-maven-plugin` during `mvnw install` (`npm ci`, `npm run build`); no separate npm commands are needed.
- Run the pre-commit profile before every commit. It rewrites files (license headers and OpenRewrite recipes, some of which change code), and a green build can still have changed files or left markers, so check `git status`, fix every error and warning, review the diff and commit it.
- Never commit a recipe marker (`/*~~(...)~~>*/`). Fix the finding or, for a cuioss recipe, put `// cui-rewrite:disable <RecipeName>` before the element's first annotation.
- Build and test through Maven and JUnit only; don't run `javac` or write ad-hoc verifier classes.

## Code conventions

- Java 25.
- Required parameters take Lombok `@NonNull`; nullable return values are `Optional`.
- Java packages start with `de.cuioss.jsf`.
- Prefer records for data carriers, package-private over public, final fields and immutable collections.
- Throw and catch specific exception types, not `Exception` or `RuntimeException`.
- Every public and protected type has Javadoc; every package has a `package-info.java`.
- Log through `de.cuioss.tools.logging.CuiLogger` (`private static final CuiLogger LOGGER`): `%s` placeholders, the exception as first argument. No slf4j, log4j, `System.out` or `System.err`.
- Templated messages are `LogRecord` constants in DSL-style nested classes, numbered INFO 001–099, WARN 100–199, ERROR 200–299, and documented in the module's `doc/LogMessages.adoc`.
- Documentation is AsciiDoc: cross-reference with `xref:` and put a blank line before every list. Update it and the Javadoc when API, features or configuration change.

## Testing

- JUnit 5, Arrange-Act-Assert, no dependency on execution order.
- Use `@ParameterizedTest` for three or more similar variants.
- Mock with EasyMock; no Mockito, PowerMock or Hamcrest.
- Use the CUI test libraries for what they cover: `cui-test-generator` (test data), `cui-test-value-objects` (value-object contracts), `cui-test-juli-logger` (`@EnableTestLogger`, log assertions).
- JSF and CDI tests use `@EnableJSFCDIEnvironment`; `cui-jsf-test` holds the shared mock producers.
- Test every public API and keep line and branch coverage at 80% or more.

## Design notes

- Compose component behaviour from the partial providers in `de.cuioss.jsf.api.components.partial` instead of deeper inheritance: providers are stateless, reach component state only through `ComponentBridge`, and are attached with Lombok `@Delegate`.

## Working rules

- Ask the user when in doubt; don't guess APIs or standards.
- Research current best practice before proposing a change.
- Ask before adding a dependency.
- Extend existing documents; create a new one only when asked.
- Don't work around security controls, and keep sensitive data out of logs and output.
- Put temporary and generated files in `.plan/temp/`.

## Git workflow

`main` is protected: never push to it directly. Use the `gh` CLI for GitHub.

1. Create a branch named `feature/*`, `fix/*`, `chore/*` or `release/*`.
2. Run the pre-commit profile, then commit.
3. Push and open a pull request against `main` (`gh pr create`).
4. Wait for CI and the review bots: `gh pr checks --watch`.
5. Answer every review comment and resolve its thread
   (`gh api --paginate repos/{owner}/{repo}/pulls/<number>/comments`):
   - clearly valid and fixable: fix it, push, reply with what changed;
   - you disagree, or it is out of scope: reply with the reason;
   - not certain: ask the user before acting.
6. Don't merge or enable auto-merge unless the user says so. `main` has a merge queue: `gh pr merge --squash` enqueues, and `--delete-branch` is rejected.
7. After the merge: `git checkout main && git pull`.

## Releases

Merging a change of `release.current-version` in `.github/project.yml` publishes to Maven Central, and a
published version cannot be withdrawn. Never change it in an ordinary pull request, and don't dispatch the
`Release` workflow unless the user asks for a release. Releases follow the runbook
`.claude/skills/release/SKILL.md`; never run Maven release goals by hand.
