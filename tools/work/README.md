# Work tools

Scripts used to build, review and publish scenes with agent workers. Everything is repo-relative: run them from
anywhere inside this clone. Scratch output (shots, prompts, queue, run output) goes to `.work/` at the repo root,
which git ignores; everything worth keeping goes into `places/<id>/` (see `places/README.md`).

| Script | What it does |
|---|---|
| `brief-common.md` | The common brief every scene worker reads first (quality bar, rules, how to build, shoot and log). |
| `shot.mjs` | Headless screenshot of a scene with WebGL, frame ms, start-up ms, console errors. Needs Playwright. |
| `review.sh` | State of each worker; for those whose log ends in DONE: build, shoot day/night × desktop/phone, sheet. |
| `codex-review.sh` | An outside, read-only review by Codex of fresh frames; saved to `places/<id>/reviews/`. |
| `main-one.sh` | Runs one scene worker on its brief `places/<id>/briefs/TASK.md`. |
| `queue.sh` | Runs the scenes listed in `.work/queue.txt` one at a time, waiting out usage limits. |
| `wait-end.sh` | Returns when any running worker session ends. |
| `pub-site.sh` | Publishes chosen files from the working tree to `main` through a clean worktree, after a test build. |

Settings (environment variables, all optional):

| Variable | Default | Used by |
|---|---|---|
| `AGENT_CLI` | `claude` | the agent command line tool that runs a worker (`main-one.sh`, `queue.sh`) |
| `AGENT_MODEL` | the CLI's own default | model for workers |
| `AGENT_CONFIG_DIR` | the CLI's default account | account (config folder) for workers |
| `CODEX_BIN` | `codex` on PATH | `codex-review.sh` |
| `CODEX_MODEL` | Codex's own default | `codex-review.sh` |
| `ISC_LIMITS_CMD` | none | a command printing usage JSON `{"seven_day":{"pct":N}}`; `queue.sh` pauses at `ISC_CAP` (95) % |
| `ISC_SCRATCH` | `<repo>/.work` | scratch folder |
| `PORT` | per script | local server port |

Shell scripts need zsh and tmux (for worker sessions). `shot.mjs` needs Playwright and Chrome:
`npm i --no-save playwright` (it is not a dependency of the site build).
