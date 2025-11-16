# Tasks: Request Notes with Privacy Controls

**Feature**: Request Notes with Privacy Controls  
**Branch**: `001-request-notes`  
**Date**: 2025-01-27  
**Status**: Ready for Implementation

## Summary

This document outlines the implementation tasks for adding notes functionality to requests with privacy controls. Tasks are organized by phase, with each user story implemented as an independently testable increment.

**Total Tasks**: 40  
**User Story Breakdown**:

- Phase 1 (Setup): 4 tasks
- Phase 2 (Foundational): 2 tasks
- User Story 1 (P1): 8 tasks
- User Story 2 (P2): 6 tasks
- User Story 3 (P3): 15 tasks
- Phase 6 (Polish): 5 tasks

**Parallel Opportunities**: Tasks marked with [P] can be executed in parallel within their phase.

**MVP Scope**: Phase 1-3 (Setup, Foundational, User Story 1) - Enables basic notes functionality.

## Implementation Strategy

**MVP First**: Implement User Story 1 (Add and Edit Notes) first to deliver core value. User Stories 2 and 3 add privacy controls and sync integration.

**Incremental Delivery**: Each user story phase is independently testable and can be delivered incrementally.

**Dependencies**:

- User Story 1 must complete before User Story 2 (privacy toggle depends on notes field)
- User Story 2 must complete before User Story 3 (sync operations depend on privacy field)

## Phase 1: Setup

Project initialization and structure verification.

- [x] T001 Verify project structure and dependencies in packages/insomnia/package.json
- [x] T002 Review existing Request model structure in packages/insomnia/src/models/request.ts
- [x] T003 Review existing request pane tab patterns in packages/insomnia/src/ui/components/panes/request-pane.tsx
- [x] T004 Review privacy control patterns (isPrivate) in packages/insomnia/src/models/index.ts

## Phase 2: Foundational

Blocking prerequisites that must complete before user story implementation.

- [x] T005 [P] Extend BaseRequest interface with notes field in packages/insomnia/src/models/request.ts
- [x] T006 [P] Extend BaseRequest interface with notesPrivacy field in packages/insomnia/src/models/request.ts

## Phase 3: User Story 1 - Add and Edit Notes on Requests (P1)

**Goal**: Users can add personal notes to any request to document context, reminders, or implementation details. Notes are stored locally and can be edited at any time.

**Independent Test**: Can be fully tested by opening a request, navigating to the Notes tab, entering text in the textarea, and verifying the notes persist when switching between requests and reopening the application.

**Acceptance Criteria**:

- Notes tab appears in request pane
- Textarea displays existing notes or empty state
- Notes save automatically on tab/request switch
- Notes persist across app restarts

- [x] T007 [US1] Create request-notes-pane.tsx component in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [x] T008 [US1] Add Notes tab to request pane TabList in packages/insomnia/src/ui/components/panes/request-pane.tsx
- [x] T009 [US1] Add Notes TabPanel with request-notes-pane component in packages/insomnia/src/ui/components/panes/request-pane.tsx
- [x] T010 [US1] Implement textarea for notes editing in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [x] T011 [US1] Implement auto-save on tab switch in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [x] T012 [US1] Implement auto-save on request switch in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [x] T013 [US1] Connect notes textarea to request.notes field with patchRequest in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [x] T014 [US1] Verify notes persistence in NeDB database after save

## Phase 4: User Story 2 - Control Notes Privacy (P2)

**Goal**: Users can control whether their notes are synced with team members or kept private. Private notes remain local-only and are excluded from all sync operations.

**Independent Test**: Can be fully tested by creating notes on a request, toggling the privacy setting between 'private' and 'shared', and verifying that private notes are excluded from Git commits and cloud sync operations while shared notes are included.

**Acceptance Criteria**:

- Privacy toggle control appears in Notes tab
- Toggle defaults to 'private' for new notes
- Toggle switches between 'private' and 'shared'
- Privacy setting persists with notes content

- [ ] T015 [US2] Add privacy toggle control UI in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [ ] T016 [US2] Connect privacy toggle to request.notesPrivacy field with patchRequest in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [ ] T017 [US2] Set default notesPrivacy to 'private' for new requests in packages/insomnia/src/models/request.ts
- [ ] T018 [US2] Set default notesPrivacy to 'private' for existing requests without notes in packages/insomnia/src/models/request.ts
- [ ] T019 [US2] Preserve notes content when privacy setting changes in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [ ] T020 [US2] Verify privacy toggle responds within 200ms performance requirement

## Phase 5: User Story 3 - Privacy-Respecting Sync Operations (P3)

**Goal**: Sync operations (Git Sync, Cloud Sync) respect the privacy setting and exclude private notes from being committed or uploaded, while including shared notes. Additionally, when cloning requests, private notes are not copied to the cloned request, preserving user privacy.

**Independent Test**: Can be fully tested by creating requests with both private and shared notes, performing Git Sync commit or Cloud Sync upload, and verifying that only shared notes appear in the synced data while private notes remain local-only. Additionally, cloning a request with both private and shared notes should result in a cloned request with only shared notes copied.

**Acceptance Criteria**:

- Private notes excluded from Git Sync commits
- Shared notes included in Git Sync commits
- Private notes excluded from Cloud Sync uploads
- Shared notes included in Cloud Sync uploads
- Private notes excluded from cloned requests
- Shared notes copied to cloned requests
- Private notes excluded from exports (unless explicitly included)
- Shared notes included in exports
- External format imports have empty notes
- Insomnia format imports preserve notes and privacy
- Sync failures rollback notes changes
- Conflict resolution prompts user for local/remote choice

- [ ] T021 [US3] Update Git Sync to exclude private notes from commits in packages/insomnia/src/sync/git/ne-db-client.ts
- [ ] T022 [US3] Update Git Sync to include shared notes in commits in packages/insomnia/src/sync/git/ne-db-client.ts
- [ ] T023 [US3] Update Cloud Sync canSync logic to exclude private notes in packages/insomnia/src/sync/vcs/vcs.ts
- [ ] T024 [US3] Update Cloud Sync canSync logic to include shared notes in packages/insomnia/src/sync/vcs/vcs.ts
- [ ] T025 [US3] Update duplicate function to exclude private notes from cloned requests in packages/insomnia/src/models/request.ts
- [ ] T026 [US3] Update duplicate function to copy shared notes to cloned requests in packages/insomnia/src/models/request.ts
- [ ] T027 [US3] Update export logic to exclude private notes unless includePrivateNotes flag is set in packages/insomnia/src/common/insomnia-v5.ts
- [ ] T028 [US3] Update export logic to include shared notes in packages/insomnia/src/common/insomnia-v5.ts
- [ ] T029 [US3] Update import logic for external formats to initialize empty notes in packages/insomnia/src/common/import.ts
- [ ] T030 [US3] Update import logic for Insomnia format to preserve notes and notesPrivacy in packages/insomnia/src/common/import.ts
- [ ] T031 [US3] Implement rollback logic for sync failures in packages/insomnia/src/sync/git/ne-db-client.ts
- [ ] T032 [US3] Implement rollback logic for sync failures in packages/insomnia/src/sync/vcs/vcs.ts
- [ ] T033 [US3] Implement conflict detection for notes in sync merge logic
- [ ] T034 [US3] Implement user prompt for notes conflict resolution (Keep Local/Keep Remote)
- [ ] T035 [US3] Verify Local Vault storage keeps all notes local-only regardless of privacy setting

## Phase 6: Polish & Cross-Cutting Concerns

Final polish, edge case handling, and cross-cutting concerns.

- [ ] T036 Add character limit validation (100,000 chars) in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [ ] T037 Add UI feedback for notes save status in packages/insomnia/src/ui/components/panes/request-notes-pane.tsx
- [ ] T038 Verify notes support up to 100,000 characters without performance degradation
- [ ] T039 Add keyboard shortcuts documentation for Notes tab
- [ ] T040 Verify notes work correctly with all request types (HTTP, WebSocket, gRPC, Socket.IO, MCP)

## Dependencies

### User Story Completion Order

1. **Phase 1-2** (Setup & Foundational): Must complete before any user story
2. **Phase 3** (User Story 1): Can start after Phase 2, no dependencies on other stories
3. **Phase 4** (User Story 2): Requires Phase 3 (needs notes field and UI)
4. **Phase 5** (User Story 3): Requires Phase 4 (needs privacy field and toggle)
5. **Phase 6** (Polish): Requires all user stories complete

### Task Dependencies Within Phases

**Phase 3 (US1)**:

- T007 must complete before T008, T009 (component needed for tab)
- T010 must complete before T011, T012 (textarea needed for auto-save)
- T008, T009 can run in parallel after T007
- T011, T012 can run in parallel after T010

**Phase 4 (US2)**:

- T015 must complete before T016 (UI needed for connection)
- T017, T018 can run in parallel
- T019 can run after T016

**Phase 5 (US3)**:

- T021, T022 can run in parallel (Git Sync)
- T023, T024 can run in parallel (Cloud Sync)
- T025, T026 can run in parallel (cloning)
- T027, T028 can run in parallel (export)
- T029, T030 can run in parallel (import)
- T031, T032 can run in parallel (rollback)
- T033 must complete before T034 (conflict detection before resolution)

## Parallel Execution Examples

### User Story 1 (Phase 3)

**Parallel Group 1** (after T007):

- T008: Add Notes tab to TabList
- T010: Implement textarea

**Parallel Group 2** (after T008, T010):

- T009: Add Notes TabPanel
- T011: Auto-save on tab switch
- T012: Auto-save on request switch

**Sequential**:

- T007 → T008, T010 → T009, T011, T012 → T013 → T014

### User Story 2 (Phase 4)

**Parallel Group 1**:

- T015: Add privacy toggle UI
- T017: Set default for new requests
- T018: Set default for existing requests

**Sequential**:

- T015, T017, T018 → T016 → T019 → T020

### User Story 3 (Phase 5)

**Parallel Group 1** (Git Sync):

- T021: Exclude private notes from Git
- T022: Include shared notes in Git

**Parallel Group 2** (Cloud Sync):

- T023: Exclude private notes from Cloud
- T024: Include shared notes in Cloud

**Parallel Group 3** (Cloning):

- T025: Exclude private notes from clones
- T026: Copy shared notes to clones

**Parallel Group 4** (Export):

- T027: Exclude private notes from export
- T028: Include shared notes in export

**Parallel Group 5** (Import):

- T029: External format import handling
- T030: Insomnia format import handling

**Parallel Group 6** (Rollback):

- T031: Git Sync rollback
- T032: Cloud Sync rollback

**Sequential**:

- All parallel groups → T033 → T034 → T035

## Independent Test Criteria

### User Story 1

- Open any request
- Navigate to Notes tab
- Enter text in textarea
- Switch to another tab → notes saved
- Switch to another request → notes saved
- Close and reopen app → notes persist

### User Story 2

- Create notes on a request
- Toggle privacy from 'private' to 'shared'
- Verify notes content preserved
- Perform Git Sync commit → shared notes included
- Toggle privacy from 'shared' to 'private'
- Perform Git Sync commit → private notes excluded

### User Story 3

- Create request with private notes
- Perform Git Sync commit → verify private notes not in commit
- Create request with shared notes
- Perform Git Sync commit → verify shared notes in commit
- Clone request with private notes → verify cloned request has empty notes
- Clone request with shared notes → verify cloned request has shared notes
- Export with private notes → verify private notes excluded (unless flag set)
- Import from external format → verify empty notes
- Import from Insomnia format → verify notes and privacy preserved

## Notes

- All tasks follow the checklist format: `- [ ] [TaskID] [P?] [Story?] Description with file path`
- Tasks marked with [P] can be executed in parallel within their phase
- Tasks marked with [US1], [US2], [US3] belong to their respective user story phases
- File paths are absolute from repository root
- Each task is specific enough for an LLM to complete without additional context
