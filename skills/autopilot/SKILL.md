---
name: autopilot
description: Full autonomous execution from idea to working code
---

<Purpose>
Autopilot takes a brief product idea and autonomously handles the full lifecycle: requirements analysis, technical design, planning, parallel implementation, QA cycling, and multi-perspective validation. It produces working, verified code from a 2-3 line description.
</Purpose>

<Use_When>
- User wants end-to-end autonomous execution from an idea to working code
- User says "autopilot", "autonomous", "build me", "create me", "make me", "full auto", "handle it all"
- Task requires multiple phases: planning, coding, testing, and validation
</Use_When>

<Do_Not_Use_When>
- User wants to explore options or brainstorm — use `plan` skill instead
- User says "just explain", "draft only", or "what would you suggest"
- User wants a single focused code change — use `ralph` instead
- Task is a quick fix or small bug — use direct executor delegation
</Do_Not_Use_When>

<Execution_Policy>
- Each phase must complete before the next begins
- Parallel execution within phases where possible
- QA cycles repeat up to 5 times; if same error persists 3 times, stop and report
- Validation requires approval from all reviewers
</Execution_Policy>

<Steps>
1. **Phase 0 - Expansion**: Turn idea into detailed spec
   - If ralplan consensus plan exists (`.omc/plans/`): Skip to Phase 2
   - If deep-interview spec exists (`.omc/specs/`): Skip to Phase 1
   - Otherwise: Analyst extracts requirements, Architect creates technical spec
   - Output: `.omc/autopilot/spec.md`

2. **Phase 1 - Planning**: Create implementation plan from spec
   - Architect creates plan, Critic validates
   - Output: `.omc/plans/autopilot-impl.md`

3. **Phase 2 - Execution**: Implement the plan
   - Executor (Haiku): Simple tasks
   - Executor (Sonnet): Standard tasks
   - Executor (Opus): Complex tasks
   - Run independent tasks in parallel

4. **Phase 3 - QA**: Cycle until all tests pass
   - Build, lint, test, fix failures
   - Repeat up to 5 cycles

5. **Phase 4 - Validation**: Multi-perspective review in parallel
   - Architect: Functional completeness
   - Code-reviewer: Quality review
   - All must approve; fix and re-validate on rejection

6. **Phase 5 - Cleanup**: Delete all state files on success
</Steps>
