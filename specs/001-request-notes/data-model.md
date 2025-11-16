# Data Model: Request Notes with Privacy Controls

**Feature**: Request Notes with Privacy Controls  
**Date**: 2025-01-27

## Entity: Request

### Overview

The `Request` entity is extended with two new optional fields to support notes with privacy controls. Notes are stored as part of the request model and inherit the request's lifecycle and storage backend behavior.

### Schema Extension

**File**: `packages/insomnia/src/models/request.ts`

**Base Interface**: `BaseRequest` (extends `BaseModel`)

**New Fields**:

```typescript
interface BaseRequest {
  // ... existing fields
  notes?: string; // User notes content (optional, defaults to empty string)
  notesPrivacy?: 'private' | 'shared'; // Privacy setting (optional, defaults to 'private')
}
```

### Field Definitions

#### `notes` (string, optional)

- **Type**: `string`
- **Required**: No (optional field)
- **Default**: `''` (empty string)
- **Constraints**:

  - Maximum length: 100,000 characters (enforced in UI, not database)
  - Supports any Unicode text content
  - No special formatting required (plain text)

- **Purpose**: Stores user-entered notes content for the request
- **Storage**: Persisted in NeDB regardless of privacy setting
- **Sync Behavior**:

  - Included in sync if `notesPrivacy === 'shared'`
  - Excluded from sync if `notesPrivacy === 'private'`

#### `notesPrivacy` ('private' | 'shared', optional)

- **Type**: `'private' | 'shared'`
- **Required**: No (optional field)
- **Default**: `'private'`
- **Values**:
  - `'private'`: Notes are local-only, excluded from all sync operations (Git Sync, Cloud Sync)
  - `'shared'`: Notes are synced with team members via Git Sync and Cloud Sync
- **Purpose**: Controls whether notes are synced or kept local-only
- **Storage**: Persisted in NeDB
- **Sync Behavior**:

  - When `'private'`: Notes field is excluded from sync operations
  - When `'shared'`: Notes field is included in sync operations

- **Lifecycle**:

  - Changing from `'shared'` to `'private'`: Excludes from future syncs, existing synced notes remain in remote
  - Changing from `'private'` to `'shared'`: Makes notes eligible for sync operations

### Relationships

- **Request → Notes**: One-to-one relationship (each request has one notes field)
- **Request → NotesPrivacy**: One-to-one relationship (each request has one privacy setting)
- **Inheritance**: Notes inherit request's parent workspace, project, and organization relationships

### State Transitions

#### Privacy Toggle

**Transition**: `'private'` → `'shared'`

- **Trigger**: User toggles privacy control in UI
- **Effect**: Notes become eligible for sync operations
- **Sync Impact**: Next sync will include notes in commit/upload

**Transition**: `'shared'` → `'private'`

- **Trigger**: User toggles privacy control in UI
- **Effect**: Notes excluded from future sync operations
- **Sync Impact**: Existing synced notes remain in remote, but no further updates are synced

#### Notes Content Updates

**Transition**: Empty → Has Content

- **Trigger**: User enters text in notes textarea
- **Effect**: `notes` field updated, auto-saved
- **Sync Impact**: Depends on `notesPrivacy` setting

**Transition**: Has Content → Empty

- **Trigger**: User clears notes textarea
- **Effect**: `notes` field set to empty string, auto-saved
- **Sync Impact**: If `notesPrivacy === 'shared'`, empty notes will be synced

### Validation Rules

1. **Notes Length**: Maximum 100,000 characters (enforced in UI, not database schema)
1. **Privacy Value**: Must be either `'private'` or `'shared'` (TypeScript type enforcement)
1. **Default Values**:

   - New requests: `notes: ''`, `notesPrivacy: 'private'`
   - Existing requests without notes: `notes: ''`, `notesPrivacy: 'private'` (migration)

### Migration Strategy

**Existing Requests**:

- All existing requests will have `notes` and `notesPrivacy` fields added with default values
- Migration runs on app startup or first access
- Default: `notes: ''`, `notesPrivacy: 'private'`
- No data loss - additive change only

**Migration Code Location**: `packages/insomnia/src/models/request.ts` (migrations section)

### Sync Behavior

#### Git Sync

**Inclusion Criteria**:

- Notes included if `notesPrivacy === 'shared'`
- Notes excluded if `notesPrivacy === 'private'`

**Implementation**:

- Filter at serialization level in `packages/insomnia/src/sync/git/ne-db-client.ts`
- When writing request to Git, exclude `notes` field if `notesPrivacy === 'private'`
- When reading from Git, `notes` field only present if it was committed (i.e., was shared)

#### Cloud Sync

**Inclusion Criteria**:

- Notes included if `notesPrivacy === 'shared'`
- Notes excluded if `notesPrivacy === 'private'`

**Implementation**:

- Filter in `canSync()` logic or at serialization level
- Similar to Git Sync - exclude `notes` field if `notesPrivacy === 'private'`

#### Local Vault

**Behavior**:

- All notes remain local-only regardless of `notesPrivacy` setting
- No sync operations performed
- Privacy setting has no effect (but still stored for consistency)

### Cloning Behavior

**Source Request with Private Notes**:

- Cloned request: `notes: ''`, `notesPrivacy: 'private'` (default)
- Private notes are not copied

**Source Request with Shared Notes**:

- Cloned request: `notes: <source notes content>`, `notesPrivacy: 'shared'`
- Shared notes are copied with privacy setting preserved

**Source Request with Both**:

- Not applicable - each request has single `notes` field (not both private and shared)
- If privacy is toggled, only one state exists at a time

**Implementation**:

- Modify `duplicate()` function in `packages/insomnia/src/models/request.ts`
- Add logic to conditionally copy `notes` field based on `notesPrivacy` value

### Export/Import Behavior

#### Export (Insomnia V5 Format)

**Private Notes**:

- Excluded from export unless `includePrivateNotes` flag is set
- Follows same pattern as `includePrivateEnvironments`

**Shared Notes**:

- Always included in export

**Implementation**:

- Update `getInsomniaV5DataExport()` in `packages/insomnia/src/common/insomnia-v5.ts`
- Filter `notes` field based on `notesPrivacy` and export flag

#### Import (External Formats)

**Postman, OpenAPI, HAR**:

- `notes: ''` (empty)
- `notesPrivacy: 'private'` (default)
- No notes imported from external formats

#### Import (Insomnia Format)

**Behavior**:

- Preserve `notes` field from export
- Preserve `notesPrivacy` field from export
- Maintains original privacy intent

**Implementation**:

- Import logic should preserve fields if present in export
- No special handling needed if fields are in export schema

### Conflict Resolution

**Scenario**: Pulling from Git/Cloud Sync, remote has different notes than local

**Resolution**:

- Prompt user to choose: "Keep Local" or "Keep Remote"
- User decision applied per-request
- No automatic merging (notes are unstructured text)

**Implementation**:

- Conflict detection in sync merge logic
- UI prompt similar to existing merge conflict resolution
- Resolution stored in conflict resolution state

### Database Storage

**Database**: NeDB (`insomnia.Request.db`)

**Storage Format**:

- Fields stored as part of Request document
- No separate collection or table
- Indexed by request `_id` (inherited from BaseModel)

**Persistence**:

- Notes persisted immediately on save (auto-save on tab switch/request change)
- No separate save action required
- Persisted regardless of privacy setting (local storage always)

### Constraints and Limitations

1. **Single Notes Field**: Each request has one notes field (not separate private/shared notes)
1. **Privacy Toggle**: Changing privacy affects future syncs, not past synced data
1. **No Versioning**: Notes don't have version history (unlike RequestVersion)
1. **No Rich Text**: Plain text only, no formatting support
1. **Character Limit**: 100,000 characters maximum (UI-enforced)

### Future Considerations

- Notes versioning/history (if needed)
- Rich text formatting support
- Notes search/filtering
- Notes templates
- Notes sharing permissions (beyond private/shared binary)
