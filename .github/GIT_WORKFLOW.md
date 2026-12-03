# Git workflow

Create a branch from the current `main` and keep each commit focused on a reviewable change. Check the working tree before editing and preserve existing user changes.

Use the conventional commit format.

```text
<type>: <subject>
```

Use `feat` for features, `fix` for corrections, `docs` for documentation, `style` for formatting, and `chore` for maintenance.

Stage the intended paths explicitly, inspect the complete diff, and run the checks in [AGENTS.md](../AGENTS.md). Keep generated `_site/`, local caches, installed dependencies, and credentials outside commits. Track dependency lockfiles alongside their manifests.

Describe the resulting behavior and validation in the pull request. Keep the pull request available for review until the user authorizes merging.
