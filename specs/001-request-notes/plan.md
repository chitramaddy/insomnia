# Implementation Plan: Request Notes with Privacy Controls

**Branch**: `001-request-notes` | **Date**: 2025-01-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-request-notes/spec.md`

## Summary

Add a notes field to requests with privacy controls, allowing users to document context, reminders, and implementation details. Notes can be marked as 'private' (local-only, excluded from sync) or 'shared' (synced with team). The feature follows existing Insomnia patterns for privacy control (similar to Private Environments) and integrates seamlessly with Git Sync, Cloud Sync, and Local Vault storage backends.

## Technical Context

**Language/Version**: TypeScript 5.8.3, Node.js >=22  
**Primary Dependencies**: React, React Router, Electron, NeDB (embedded database), Tailwind CSS  
**Storage**: NeDB (local embedded database) - `insomnia.Request.db`  
**Testing**: Vitest (unit), Playwright (E2E)  
**Target Platform**: Electron desktop application (Windows, macOS, Linux)  
**Project Type**: Electron desktop app (monorepo with npm workspaces)  
**Performance Goals**:

- Privacy toggle responds within 200ms
- Notes save within 1 second of user stopping typing
- Support up to 100,000 characters without performance degradation
- Auto-save on tab/request switch without blocking UI

**Constraints**:

- Must follow existing Insomnia UI patterns (React Aria Tabs, Tailwind CSS)
- Must respect privacy settings in all sync operations (Git Sync, Cloud Sync)
- Must exclude private notes from exports unless explicitly included
- Must handle sync failures with rollback (no partial commits)
- Must prompt user for conflict resolution when pulling from sync

**Scale/Scope**:

- Extends existing Request model (used across all request types: HTTP, WebSocket, gRPC, Socket.IO, MCP)
- Single new tab in request pane UI
- Two new fields on Request model: `notes` (string), `notesPrivacy` ('private' | 'shared')
- Affects sync operations (Git Sync, Cloud Sync), cloning, import/export flows

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

### I. Clean and Readable Code ✅

- **Status**: PASS
- **Rationale**: Feature follows existing patterns (Private Environments approach), uses established UI components, maintains consistency with codebase

### II. TypeScript First ✅

- **Status**: PASS
- **Rationale**: All new code will use TypeScript (.ts/.tsx), Request model already uses TypeScript interfaces

### III. React Component Standards ✅

- **Status**: PASS
- **Rationale**: New Notes tab component will follow existing request pane tab patterns (React Aria Tabs), use arrow function components, PascalCase naming

### IV. Styling with Tailwind and CSS Variables ✅

- **Status**: PASS
- **Rationale**: Notes tab UI will use Tailwind utility classes, CSS variables for theming (following existing request pane tab styling)

### V. File Structure and Naming Conventions ✅

- **Status**: PASS
- **Rationale**:
  - Component: `packages/insomnia/src/ui/components/panes/request-notes-pane.tsx` (kebab-case)
  - Model extension: `packages/insomnia/src/models/request.ts` (existing file)
  - Follows existing directory structure

### VI. Technology Stack Adherence ✅

- **Status**: PASS
- **Rationale**: Uses only approved stack: React, TypeScript, Electron, Tailwind, NeDB, Vitest, Playwright

**Overall**: All constitution gates pass. No violations detected.

## Project Structure

### Documentation (this feature)

```text
specs/001-request-notes/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command) - N/A (no API contracts)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
packages/insomnia/src/
├── models/
│   └── request.ts                    # Extend BaseRequest interface with notes, notesPrivacy fields
├── ui/
│   └── components/
│       └── panes/
│           └── request-notes-pane.tsx  # New Notes tab component
├── sync/
│   ├── git/
│   │   └── ne-db-client.ts           # Update to exclude private notes from Git reads
│   └── vcs/
│       └── vcs.ts                     # Update canSync logic for notes privacy
├── common/
│   ├── insomnia-v5.ts                # Update export/import to handle notes privacy
│   └── import.ts                     # Update import logic for notes
└── routes/
    └── organization.$organizationId.project.$projectId.workspace.$workspaceId.debug.request.$requestId.duplicate.tsx  # Update cloning logic
```

**Structure Decision**: Extends existing monorepo structure. No new packages or major restructuring needed. New component follows existing request pane tab pattern. Model changes are additive (new optional fields with defaults).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations detected. All changes are additive and follow existing patterns.
