# Feature Specification: Request Notes with Privacy Controls

**Feature Branch**: `001-request-notes`  
**Created**: 2025-01-27  
**Status**: Draft  
**Input**: User description: "Add a notes field to requests with privacy controls."

## Clarifications

### Session 2025-01-27

- Q: When a user changes notes privacy from 'shared' to 'private', what should happen to notes that were already synced to remote (Git/Cloud)? → A: Exclude from future syncs only (leave existing synced notes in place, stop syncing going forward)
- Q: When importing requests (from external formats like Postman, OpenAPI, HAR, etc.), how should notes be handled? → A: No notes imported (imported requests have empty notes field, defaulting to private)
- Q: When importing requests from another Insomnia export/backup (Insomnia format), should notes be preserved? → A: Preserve notes with privacy setting (import notes and their privacy flag from Insomnia exports)
- Q: If a sync operation (Git Sync or Cloud Sync) fails partway through, how should the system handle notes that were already synced vs. those that weren't? → A: Rollback on failure (if sync fails, no notes changes are committed; system returns to pre-sync state)
- Q: When pulling from Git Sync or Cloud Sync, if a request has notes in the remote that differ from local notes, how should the system resolve the conflict? → A: Prompt user to choose (ask user which version to keep)

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Add and Edit Notes on Requests (Priority: P1)

Users can add personal notes to any request to document context, reminders, or implementation details. Notes are stored locally and can be edited at any time.

**Why this priority**: This is the core functionality that enables users to document their requests. Without this, the feature provides no value.

**Independent Test**: Can be fully tested by opening a request, navigating to the Notes tab, entering text in the textarea, and verifying the notes persist when switching between requests and reopening the application.

**Acceptance Scenarios**:

1. **Given** a user has a request open, **When** they navigate to the Notes tab, **Then** they see an empty textarea (if no notes exist) or existing notes content
2. **Given** a user is viewing the Notes tab, **When** they type text in the textarea, **Then** the text is displayed in real-time
3. **Given** a user has entered notes in the textarea, **When** they switch to another tab or request, **Then** the notes are automatically saved
4. **Given** a user has saved notes on a request, **When** they reopen that request later, **Then** the previously saved notes are displayed

---

### User Story 2 - Control Notes Privacy (Priority: P2)

Users can control whether their notes are synced with team members or kept private. Private notes remain local-only and are excluded from all sync operations.

**Why this priority**: Privacy control is essential for users who want to keep personal notes separate from shared team data. This enables the feature to work with existing sync backends.

**Independent Test**: Can be fully tested by creating notes on a request, toggling the privacy setting between 'private' and 'shared', and verifying that private notes are excluded from Git commits and cloud sync operations while shared notes are included.

**Acceptance Scenarios**:

1. **Given** a user is viewing the Notes tab, **When** they see the privacy toggle, **Then** it defaults to 'private' for new notes
2. **Given** a user has notes with privacy set to 'private', **When** they toggle to 'shared', **Then** the notes become eligible for sync operations
3. **Given** a user has notes with privacy set to 'shared', **When** they toggle to 'private', **Then** the notes are excluded from future sync operations (existing synced notes remain in remote, but no further updates are synced)
4. **Given** a user has existing notes, **When** they change the privacy setting, **Then** the notes content is preserved and only the privacy flag changes

---

### User Story 3 - Privacy-Respecting Sync Operations (Priority: P3)

Sync operations (Git Sync, Cloud Sync) respect the privacy setting and exclude private notes from being committed or uploaded, while including shared notes. Additionally, when cloning requests, private notes are not copied to the cloned request, preserving user privacy.

**Why this priority**: This ensures user privacy expectations are met and prevents accidental exposure of private notes through sync operations and cloning. This is critical for trust and security.

**Independent Test**: Can be fully tested by creating requests with both private and shared notes, performing Git Sync commit or Cloud Sync upload, and verifying that only shared notes appear in the synced data while private notes remain local-only. Additionally, cloning a request with both private and shared notes should result in a cloned request with only shared notes copied.

**Acceptance Scenarios**:

1. **Given** a request has notes with privacy set to 'private', **When** a user performs Git Sync commit, **Then** the private notes are excluded from the commit
1. **Given** a request has notes with privacy set to 'shared', **When** a user performs Git Sync commit, **Then** the shared notes are included in the commit
1. **Given** a request has notes with privacy set to 'private', **When** a user performs Cloud Sync upload, **Then** the private notes are excluded from the upload
1. **Given** a request has notes with privacy set to 'shared', **When** a user performs Cloud Sync upload, **Then** the shared notes are included in the upload
1. **Given** a user is using Local Vault storage, **When** they create notes (regardless of privacy setting), **Then** all notes remain local-only and are never synced
1. **Given** a request has notes with privacy set to 'private', **When** a user clones the request, **Then** the cloned request has no notes (empty notes field)
1. **Given** a request has notes with privacy set to 'shared', **When** a user clones the request, **Then** the cloned request contains the shared notes content
1. **Given** a request has both private and shared notes, **When** a user clones the request, **Then** the cloned request contains only the shared notes content, with private notes excluded

---

### Edge Cases

- What happens when a user has very long notes (e.g., 10,000+ characters)? The system should handle large text content without performance degradation
- How does the system handle notes when a request is duplicated or cloned? Private notes should not be cloned to the new request, while shared notes can be cloned
- What happens when notes are edited while sync operations are in progress? The system should handle concurrent edits gracefully
- What happens when pulling from Git/Cloud Sync and notes conflict between local and remote? The system should prompt user to choose which version to keep (local or remote)
- What happens if a sync operation fails partway through? The system should rollback all notes changes and return to pre-sync state (no partial commits)
- How does the system handle notes when importing/exporting requests? External format imports (Postman, OpenAPI, HAR) have empty notes field (no notes imported). Insomnia format imports preserve notes with their privacy settings. Private notes should be excluded from exports unless explicitly included
- What happens when a user switches between storage backends (e.g., from Cloud Sync to Git Sync)? Notes privacy settings should be preserved
- How does the system handle notes on requests that are part of a collection being shared? Private notes should remain private even when the request itself is shared
- What happens when cloning a request that has only private notes? The cloned request should have empty notes (no notes copied)
- What happens when cloning a request that has only shared notes? The cloned request should have the shared notes copied with privacy setting preserved as 'shared'

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST add a `notes` field (string type) to the Request model
- **FR-002**: System MUST add a `notesPrivacy` field to the Request model with type 'private' | 'shared'
- **FR-003**: System MUST default `notesPrivacy` to 'private' for all new requests and existing requests without notes
- **FR-004**: System MUST provide a Notes tab in the request pane UI with a textarea for editing notes
- **FR-005**: System MUST provide a privacy toggle control in the Notes tab to switch between 'private' and 'shared'
- **FR-006**: System MUST automatically save notes when users navigate away from the Notes tab or switch requests
- **FR-007**: System MUST persist notes in the local database regardless of privacy setting
- **FR-008**: System MUST exclude notes with `notesPrivacy` set to 'private' from Git Sync commit operations
- **FR-009**: System MUST include notes with `notesPrivacy` set to 'shared' in Git Sync commit operations
- **FR-010**: System MUST exclude notes with `notesPrivacy` set to 'private' from Cloud Sync upload operations
- **FR-011**: System MUST include notes with `notesPrivacy` set to 'shared' in Cloud Sync upload operations
- **FR-018**: System MUST exclude private notes from future sync operations when privacy is toggled from 'shared' to 'private' (existing synced notes remain in remote repositories but are not updated)
- **FR-012**: System MUST keep all notes local-only when using Local Vault storage backend (regardless of privacy setting)
- **FR-013**: System MUST exclude private notes when duplicating or cloning requests (cloned requests must have empty notes field if source had only private notes)
- **FR-014**: System MUST copy shared notes to cloned requests (shared notes content and privacy setting should be preserved in cloned request)
- **FR-015**: System MUST exclude private notes from request export operations unless explicitly included by user
- **FR-019**: System MUST initialize imported requests with empty notes field (no notes imported from external formats like Postman, OpenAPI, HAR)
- **FR-020**: System MUST preserve notes and privacy settings when importing from Insomnia format exports (notes and notesPrivacy fields should be imported from Insomnia export files)
- **FR-021**: System MUST rollback all notes changes if sync operation fails (if Git Sync or Cloud Sync fails, system must return to pre-sync state with no partial commits)
- **FR-022**: System MUST prompt user to resolve conflicts when pulling from Git/Cloud Sync and notes differ between local and remote (user must choose to keep local or remote version)
- **FR-016**: System MUST follow existing Insomnia UI patterns for tabs, textareas, and toggle controls
- **FR-017**: System MUST follow the Private Environments approach for privacy control implementation (using similar patterns to `isPrivate` flag)

### Key Entities _(include if feature involves data)_

- **Request**: The existing request entity that will be extended with `notes` (string) and `notesPrivacy` ('private' | 'shared') fields. Notes are stored as part of the request model and inherit the request's lifecycle and storage backend behavior.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Users can add and edit notes on any request within 2 clicks (open request → click Notes tab)
- **SC-002**: Notes are automatically saved without requiring explicit save action (saves within 1 second of user stopping typing or navigating away)
- **SC-003**: 100% of private notes are excluded from Git Sync commits and Cloud Sync uploads (zero private notes found in synced data)
- **SC-004**: 100% of shared notes are included in Git Sync commits and Cloud Sync uploads when sync operations are performed
- **SC-005**: Notes persist correctly across application restarts (100% of saved notes are retrievable after app restart)
- **SC-006**: Privacy toggle responds to user interaction within 200ms (immediate visual feedback)
- **SC-007**: Notes support text content up to 100,000 characters without performance degradation (textarea remains responsive)
- **SC-008**: 100% of cloned requests exclude private notes from source request (zero private notes found in cloned requests)
- **SC-009**: 100% of shared notes are correctly copied to cloned requests (all shared notes from source appear in cloned request)
