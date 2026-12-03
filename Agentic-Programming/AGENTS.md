# Color Flood agent workflow

## Scope and specification

All agent changes must stay inside `Agentic-Programming`. Preserve unrelated
user edits. Read `DEVELOPMENT.md` before making changes or reviewing work.
Currently, that filename does not exist: the project's development specification
is `DevelopmentDoc.md`. Read and follow that existing file as the fallback; do not
rename or duplicate it. If both files exist and conflict, ask the human programmer
to resolve the requirements before performing dependent work.

The current authorization covers only the three custom agent configurations and
this workflow file. No game implementation milestone has been approved. Do not
implement the game until the human explicitly approves a milestone and its scope.

## Roles

| Agent | Configuration | Responsibility |
|---|---|---|
| Developer | `.codex/agents/developer.toml` | Implement only approved features; preserve the specified class design; apply SRP and ISP; correct review findings and test failures. |
| Evaluator | `.codex/agents/evaluator.toml` | Review requirements, logic, SRP, and ISP; report evidence and recommend corrections without editing application code or project files. |
| Tester | `.codex/agents/tester.toml` | Create and execute tests; report actual results and reproducible failures; edit only test files, fixtures, and reports, never application source code. |

Preserve the specification's division of responsibilities among `GameController`,
`Board`, `Tile`, `FloodFill`, `MoveManager`, and `GameUI`. Each class must have a
single responsibility (SRP) and depend only on the operations it needs (ISP).

## Required milestone workflow

1. **Human approval to begin:** The human programmer approves one milestone,
   defining its scope and acceptance criteria. Approval of one milestone does not
   authorize later milestones or optional improvements.
2. **Developer implementation:** The Developer reads the specification, implements
   only that milestone, and reports changed files, significant design choices,
   and validation performed.
3. **Evaluator review:** The Evaluator checks the implementation against the
   approved requirements and class design, verifies SRP and ISP, and reports
   findings with evidence and recommended corrections.
4. **Tester execution:** The Tester creates and executes applicable tests and
   reports expected versus actual outputs. Mark unavailable or unexecuted checks
   as blocked or not run. Do not claim that unexecuted tests passed.
5. **Correction loop:** Return failed requirements or tests to the Developer.
   After corrections, repeat Evaluator review and Tester execution until the
   milestone meets its acceptance criteria with no unresolved findings or failed
   required checks. Resolve blocked required checks before requesting completion
   approval. Requirements outside the approved scope go to the human for a scope
   decision; agents must not expand the milestone themselves.
6. **Human approval to complete:** Present the implementation summary, evaluation,
   and actual test results to the human programmer. Wait for explicit approval of
   the completed milestone. Begin a subsequent milestone only after the human
   also approves its scope under step 1.

The agents' review and test results are evidence for the human programmer; they
do not substitute for the human's milestone approvals.
