---
name: plan
description: Strategic planning with optional interview workflow
---

<Purpose>
Plan creates comprehensive, actionable work plans through intelligent interaction. It auto-detects whether to interview the user (broad requests) or plan directly (detailed requests), and supports consensus mode (iterative Planner/Architect/Critic loop) and review mode (Critic evaluation of existing plans).
</Purpose>

<Use_When>
- User wants to plan before implementing — "plan this", "plan the", "let's plan"
- User wants structured requirements gathering for a vague idea
- User wants an existing plan reviewed — "review this plan", `--review`
- User wants multi-perspective consensus on a plan — `--consensus`, "ralplan"
</Use_When>

<Do_Not_Use_When>
- User wants autonomous end-to-end execution — use `autopilot` instead
- User wants to start coding immediately with a clear task — use `ralph` or delegate to executor
- Task is a single focused fix with obvious scope — skip planning, just do it
</Do_Not_Use_When>

<Steps>

### Mode Selection
| Mode | Trigger | Behavior |
|------|---------|----------|
| Interview | Default for broad requests | Interactive requirements gathering |
| Direct | `--direct`, or detailed request | Skip interview, generate plan directly |
| Consensus | `--consensus`, "ralplan" | Planner → Architect → Critic loop |
| Review | `--review` | Critic evaluation of existing plan |

### Interview Mode
1. Classify the request: Broad (vague) triggers interview mode
2. Ask one focused question using AskUserQuestion
3. Gather codebase facts first via explore agent before asking user
4. Build on answers — each question builds on previous
5. Consult Analyst (Opus) for hidden requirements
6. Create plan when user signals readiness: "create the plan", "I'm ready"

### Direct Mode
1. Quick Analysis: Optional brief Analyst consultation
2. Create plan immediately
3. Review (optional): Critic review if requested

### Consensus Mode (`--consensus`)
1. Planner creates initial plan with RALPLAN-DR summary (Principles, Decision Drivers, Options)
2. Architect reviews for architectural soundness
3. Critic evaluates against quality criteria
4. Re-review loop (max 5 iterations) if rejected
5. Final plan includes ADR section
6. Output approved plan and stop (do NOT auto-execute)

### Output
- Save plan to `.omc/plans/{name}.md`
- Save open questions to `.omc/plans/open-questions.md`
</Steps>
