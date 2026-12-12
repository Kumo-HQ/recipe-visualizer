# Workflows

- ci.yml: reusable validation gate, also runs on pull requests, non-main branch pushes and manual dispatch.
- test-library.yml: reusable library test/build job, produces library artifact and Pages artifact on main.
- skill-tests.yml: reusable standalone skill tests and runtime drift check.
- deploy-pages.yml: main pushes or manual main dispatch; calls CI, then deploys the exact artifact from that run only after both test jobs succeed.

Main pushes run CI through Deploy Pages, avoiding a duplicate standalone CI run. Deployment permissions are scoped to the deploy job. No workflow_run privilege escalation or cross-run artifact lookup is needed.

The Git-backed plugin marketplace reads repository source; no separate deployment is necessary yet. Release Please, plugin release tags/ZIPs and npm publication are intentionally deferred.
