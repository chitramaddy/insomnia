# Research: Request Notes with Privacy Controls

**Feature**: Request Notes with Privacy Controls  
**Date**: 2025-01-27  
**Status**: Complete

## Research Questions Resolved

### 1. Privacy Toggle Lifecycle Behavior

**Question**: When a user changes notes privacy from 'shared' to 'private', what should happen to notes that were already synced to remote (Git/Cloud)?

**Decision**: Exclude from future syncs only (leave existing synced notes in place, stop syncing going forward)

**Rationale**:

- Prevents data loss - existing synced notes remain accessible to team members who already have them
- Avoids complex deletion logic across Git and Cloud Sync backends
- Aligns with user expectation that toggling privacy protects future changes, not past ones
- Matches behavior of Private Environments when toggled from shared to private

**Alternatives Considered**:

- **Remove from remote immediately**: Rejected - requires complex deletion logic, may break team workflows if notes are already pulled
- **Prompt user to choose**: Rejected - adds unnecessary friction for a common operation

**Implementation Notes**:

- Sync operations check `notesPrivacy` field before including notes
- No deletion of existing synced notes required
- Future syncs simply exclude notes when `notesPrivacy === 'private'`

---

### 2. External Format Import Behavior

**Question**: When importing requests (from external formats like Postman, OpenAPI, HAR, etc.), how should notes be handled?

**Decision**: No notes imported (imported requests have empty notes field, defaulting to private)

**Rationale**:

- External formats (Postman, OpenAPI, HAR) don't have a standard notes field
- Prevents confusion from attempting to map non-existent fields
- Keeps feature focused on Insomnia-native notes functionality
- Defaulting to private ensures no accidental exposure

**Alternatives Considered**:

- **Import notes if present**: Rejected - external formats don't support notes, would require format-specific parsing
- **Import notes and default to shared**: Rejected - violates privacy-by-default principle

**Implementation Notes**:

- Import functions initialize `notes: ''` and `notesPrivacy: 'private'` for all external format imports
- No special handling needed - default values suffice

---

### 3. Insomnia Format Import Behavior

**Question**: When importing requests from another Insomnia export/backup (Insomnia format), should notes be preserved?

**Decision**: Preserve notes with privacy setting (import notes and their privacy flag from Insomnia exports)

**Rationale**:

- Maintains data fidelity when moving between Insomnia instances
- Respects original privacy intent of the user
- Enables backup/restore workflows without data loss
- Aligns with existing Insomnia export/import behavior for other fields

**Alternatives Considered**:

- **No notes imported**: Rejected - would break backup/restore workflows, loses user data
- **Preserve notes but default to private**: Rejected - loses privacy intent, may expose notes that were meant to be private

**Implementation Notes**:

- Insomnia V5 export format already includes all request fields
- Import logic should preserve `notes` and `notesPrivacy` fields from export
- No special handling needed if fields are included in export schema

---

### 4. Sync Failure Handling

**Question**: If a sync operation (Git Sync or Cloud Sync) fails partway through, how should the system handle notes that were already synced vs. those that weren't?

**Decision**: Rollback on failure (if sync fails, no notes changes are committed; system returns to pre-sync state)

**Rationale**:

- Maintains data consistency - prevents partial sync states
- Prevents data loss or confusion from incomplete syncs
- Aligns with transactional behavior expected in sync operations
- Matches existing Insomnia sync rollback behavior

**Alternatives Considered**:

- **Partial commit allowed**: Rejected - creates inconsistent state, difficult to recover from
- **Retry automatically**: Rejected - may mask underlying issues, could cause infinite retry loops

**Implementation Notes**:

- Sync operations should use transaction-like behavior
- On failure, revert all notes changes to pre-sync state
- Error handling should be at sync operation level, not per-note

---

### 5. Conflict Resolution Strategy

**Question**: When pulling from Git Sync or Cloud Sync, if a request has notes in the remote that differ from local notes, how should the system resolve the conflict?

**Decision**: Prompt user to choose (ask user which version to keep - local or remote)

**Rationale**:

- Notes are user-generated content with subjective value
- Automatic resolution (remote wins or local wins) risks data loss
- User is best positioned to decide which version is more valuable
- Aligns with existing Insomnia conflict resolution patterns for other fields

**Alternatives Considered**:

- **Remote wins**: Rejected - may overwrite valuable local notes
- **Local wins**: Rejected - may ignore important team updates
- **Merge if possible**: Rejected - notes are unstructured text, merging would create confusion

**Implementation Notes**:

- Conflict resolution UI should show both versions side-by-side
- User can choose "Keep Local" or "Keep Remote"
- Resolution should be per-request, not global
- Follow existing Insomnia merge conflict resolution patterns

---

## Technical Patterns Identified

### Privacy Control Pattern (Private Environments)

**Pattern**: `isPrivate` boolean flag on model, checked by `canSync()` function

**Location**:

- `packages/insomnia/src/models/index.ts` - `canSync()` function
- `packages/insomnia/src/models/environment.ts` - `BaseEnvironment.isPrivate`
- `packages/insomnia/src/models/request.ts` - `BaseRequest.isPrivate`

**Implementation**:

```typescript
export function canSync(d: BaseModel) {
  if (d.isPrivate) {
    return false;
  }
  // ... other checks
}
```

**Application to Notes**: Use `notesPrivacy` field with similar pattern - check `notesPrivacy === 'private'` before syncing notes field.

---

### Git Sync Exclusion Pattern

**Pattern**: `NeDBClient.readFile()` throws error if `doc.isPrivate === true`

**Location**: `packages/insomnia/src/sync/git/ne-db-client.ts:58`

**Implementation**:

```typescript
if (!doc || doc.isPrivate) {
  throw this._errMissing(filePath);
}
```

**Application to Notes**: When serializing request for Git, exclude `notes` field if `notesPrivacy === 'private'`. Can be done at serialization level or by filtering fields before write.

---

### Request Pane Tab Pattern

**Pattern**: React Aria Tabs with TabList and TabPanel components

**Location**: `packages/insomnia/src/ui/components/panes/request-pane.tsx`

**Implementation**:

- Uses `@react-aria/tabs` components
- Tabs styled with Tailwind classes
- Tab content in TabPanel components
- Tab state managed by React Aria

**Application to Notes**: Add new Tab and TabPanel for Notes, following same pattern as existing tabs (Params, Body, Auth, Headers, Scripts, Docs).

---

### Cloning/Duplication Pattern

**Pattern**: `db.duplicate()` copies all fields, then patch applied

**Location**: `packages/insomnia/src/models/request.ts:337`

**Implementation**:

```typescript
export async function duplicate(request: Request, patch: Partial<Request> = {}) {
  // ... name handling
  return db.duplicate<Request>(request, {
    name,
    metaSortKey,
    ...patch,
  });
}
```

**Application to Notes**: In duplicate function, add logic to exclude `notes` if `notesPrivacy === 'private'`, or copy `notes` if `notesPrivacy === 'shared'`.

---

### Export/Import Pattern

**Pattern**: Filter by `isPrivate` with `includePrivateDocs` parameter

**Location**:

- `packages/insomnia/src/common/har.ts:26-34`
- `packages/insomnia/src/common/insomnia-v5.ts:474`

**Implementation**:

```typescript
const getDocWithDescendants =
  (includePrivateDocs = false) =>
  async (parentDoc: BaseModel | null) => {
    const docs = parentDoc ? await database.getWithDescendants(parentDoc) : [];
    return docs.filter(doc => !doc?.isPrivate || includePrivateDocs);
  };
```

**Application to Notes**: When exporting, exclude `notes` field if `notesPrivacy === 'private'` unless `includePrivateNotes` flag is set. For Insomnia format imports, preserve `notes` and `notesPrivacy` fields.

---

## Dependencies and Integration Points

### Model Extensions

- **File**: `packages/insomnia/src/models/request.ts`
- **Changes**: Add `notes?: string` and `notesPrivacy?: 'private' | 'shared'` to `BaseRequest` interface
- **Migration**: Default existing requests to `notesPrivacy: 'private'`, `notes: ''`

### Sync Operations

- **Git Sync**: `packages/insomnia/src/sync/git/ne-db-client.ts` - Exclude private notes from file reads
- **Cloud Sync**: `packages/insomnia/src/sync/vcs/vcs.ts` - Update `canSync` logic or add notes-specific filtering
- **Export**: `packages/insomnia/src/common/insomnia-v5.ts` - Filter notes by privacy in export
- **Import**: `packages/insomnia/src/common/import.ts` - Handle notes in import flows

### UI Components

- **Request Pane**: `packages/insomnia/src/ui/components/panes/request-pane.tsx` - Add Notes tab
- **Notes Pane**: New component `request-notes-pane.tsx` - Textarea and privacy toggle

### Cloning

- **Request Duplicate**: `packages/insomnia/src/models/request.ts:337` - Exclude private notes, copy shared notes
- **Route Handler**: `packages/insomnia/src/routes/.../duplicate.tsx` - May need updates if cloning logic is there

---

## Open Questions Resolved

All clarification questions from spec have been resolved. No remaining open questions.

---

## Next Steps

1. Create data model documentation
1. Design UI component structure
1. Plan sync integration points
1. Define cloning behavior implementation
