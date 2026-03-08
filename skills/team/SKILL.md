---
name: team
description: N coordinated agents on shared task list
---

<Purpose>
Spawn N coordinated agents working on a shared task list using Claude Code's native team tools.
</Purpose>

<Use_When>
- Task can be decomposed into independent parallel subtasks
- Multiple specialists are needed simultaneously
- User says "team", "parallel", "multiple agents", "coordinate"
</Use_When>

<Usage>
```
team N:agent-type "task description"
team "task description"
team ralph "task description"
```

Parameters:
- N: Number of teammate agents (1-20), defaults to auto-size
- agent-type: executor, debugger, designer, etc.
- ralph: Wraps pipeline in Ralph persistence loop
</Usage>

<Pipeline>
`team-plan → team-prd → team-exec → team-verify → team-fix (loop)`

Stage Agent Routing:
| Stage | Agents |
|-------|--------|
| team-plan | explore (haiku), planner (opus), analyst/architect as needed |
| team-prd | analyst (opus), critic (optional) |
| team-exec | executor (sonnet), specialist agents per task type |
| team-verify | verifier (sonnet), code-reviewer, security-reviewer |
| team-fix | executor (sonnet), debugger for type/build errors |
</Pipeline>

<Handoff_Convention>
Each completing stage writes a handoff to `.omc/handoffs/<stage>.md`:

```markdown
## Handoff: <current-stage> → <next-stage>
- **Decided**: [key decisions]
- **Rejected**: [alternatives and why]
- **Risks**: [identified risks]
- **Files**: [created or modified]
- **Remaining**: [items for next stage]
```
</Handoff_Convention>

<Worker_Protocol>
Each worker follows:
1. CLAIM: TaskList → pick assigned pending task → TaskUpdate status=in_progress
2. WORK: Execute using tools (Read, Write, Edit, Bash). Do NOT spawn sub-agents.
3. COMPLETE: TaskUpdate status=completed
4. REPORT: SendMessage to team-lead with summary
5. NEXT: Check for more assigned tasks or send "standing by"
6. SHUTDOWN: Respond to shutdown_request with shutdown_response(approve: true)
</Worker_Protocol>
