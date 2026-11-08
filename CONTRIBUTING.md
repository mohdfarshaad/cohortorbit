# Contributing

Thanks for your interest in improving CohortOrbit. The repository has no
documented organizational contribution policy or automated pull-request
workflow, so the steps below are practical project guidance rather than
additional enforced rules.

## Development setup

1. Install Bun and Node.js; provision PostgreSQL if changing or running
   database-backed features.
2. Follow [Development](docs/DEVELOPMENT.md) to create local environment files,
   install dependencies, and prepare Prisma.
3. Run backend and frontend separately while developing across the API boundary.

## Repository conventions

- Keep frontend changes in `frontend/` and API/data changes in `backend/`.
- Follow existing TypeScript, React, Express, and Prisma patterns in the
  relevant directory.
- Keep domain logic with its existing domain module and use the established
  Zod schemas where input validation is already applied.
- Avoid committing credentials, local environment files, generated output, or
  dependency install artifacts.
- Update relevant documentation when changing API routes, environment
  variables, database models, scripts, or user-facing workflows.

## Branches and commits

Create a focused branch from the current shared base before making a change.
A descriptive name such as `docs/api-reference` or `fix/course-route` is
recommended; no repository-specific branch naming scheme is configured.

Use clear, scoped commit messages that describe the change. Keep unrelated
changes in separate commits when practical. No commit-message linter or commit
hook is configured in the repository.

## Tests and quality checks

Run the relevant checks from each changed package directory:

```sh
# backend/
bun run test
bun run typecheck
bun run build
```

```sh
# frontend/
bun run test
bunx tsc --noEmit
bun run lint
```

The existing tests cover schema validation rather than integration or
end-to-end behavior. Add or update tests alongside behavior changes where
appropriate, and state clearly when external services or a database prevented
verification. Do not claim a check passed if it was not run.

## Pull requests

Before opening a pull request:

- Rebase or merge the current target branch using the repository's normal
  workflow.
- Describe the user-visible or technical change, its scope, and any relevant
  implementation choices.
- Include the checks run and their outcomes.
- Include screenshots for visual changes when useful; do not use fabricated
  or mocked screenshots to represent the running application.
- Call out migrations, environment-variable changes, provider configuration,
  and known limitations.

No pull request template or required approval policy is currently checked in.

## Bugs and feature requests

Open an issue in the repository with a concise title and enough detail to
reproduce or evaluate the request. For bugs, include expected and actual
behavior, steps to reproduce, relevant logs with secrets removed, and the
affected package. For feature proposals, describe the use case and scope before
submitting a large implementation.
