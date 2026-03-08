---
name: ralph
description: Self-referential loop until task completion with architect verification
---

<Purpose>
Ralph is a PRD-driven persistence loop that keeps working on a task until ALL user stories in prd.json have passes: true and are architect-verified. It wraps parallel execution with session persistence, automatic retry on failure, structured story tracking, and mandatory verification before completion.
</Purpose>

<Use_When>
- Task requires guaranteed completion with verification (not just "do your best")
- User says "ralph", "don't stop", "must complete", "finish this", "keep going until done"
- Work may span multiple iterations and needs persistence across retries
</Use_When>

<Do_Not_Use_When>
- User wants a full autonomous pipeline from idea to code — use `autopilot` instead
- User wants to explore or plan before committing — use `plan` skill instead
- User wants a quick one-shot fix — delegate directly to an executor agent
</Do_Not_Use_When>

<Steps>
1. **PRD Setup** (first iteration only):
   - Check if `prd.json` exists. If not, generate scaffold at `.omc/prd.json`
   - Refine scaffold: replace generic criteria with task-specific acceptance criteria
   - Order stories by priority (foundational first)

2. **Pick next story**: Highest-priority story with `passes: false`

3. **Implement the current story**:
   - Delegate to specialist agents (Haiku: simple, Sonnet: standard, Opus: complex)
   - Run long operations in background

4. **Verify acceptance criteria**:
   - For EACH criterion, verify with fresh evidence
   - If any criterion NOT met, continue working

5. **Mark story complete**: Set `passes: true`, record progress in `progress.txt`

6. **Check PRD completion**:
   - If NOT all complete: loop back to Step 2
   - If ALL complete: proceed to architect verification

7. **Architect verification**:
   - Standard changes: Sonnet
   - >20 files or security/architectural changes: Opus
   - Verifies against SPECIFIC acceptance criteria from prd.json

8. **On approval**: Clean up state files

9. **On rejection**: Fix issues, re-verify, loop back
</Steps>
