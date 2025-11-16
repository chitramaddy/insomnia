# Quickstart: Request Notes with Privacy Controls

**Feature**: Request Notes with Privacy Controls  
**Date**: 2025-01-27

## Overview

Request Notes allows you to add personal or shared notes to any request in Insomnia. Notes can be marked as private (local-only) or shared (synced with your team).

## Basic Usage

### Adding Notes to a Request

1. Open any request in Insomnia
1. Click the **Notes** tab in the request pane
1. Type your notes in the textarea
1. Notes are automatically saved when you:
   - Switch to another tab
   - Switch to another request
   - Close the request pane

### Setting Notes Privacy

1. In the Notes tab, locate the privacy toggle control
1. Toggle between:
   - **Private** (🔒): Notes stay local, not synced
   - **Shared** (🌐): Notes sync with team via Git Sync or Cloud Sync
1. Privacy setting is saved immediately

**Default**: New notes default to **Private**

## Privacy Settings Explained

### Private Notes

- ✅ Stored locally on your machine
- ❌ Not included in Git Sync commits
- ❌ Not included in Cloud Sync uploads
- ❌ Not included in exports (unless explicitly included)
- ❌ Not copied when cloning requests
- ✅ Always available locally, even offline

**Use Case**: Personal reminders, implementation details you don't want to share

### Shared Notes

- ✅ Stored locally on your machine
- ✅ Included in Git Sync commits
- ✅ Included in Cloud Sync uploads
- ✅ Included in exports
- ✅ Copied when cloning requests
- ✅ Visible to team members who sync

**Use Case**: Team documentation, API context, shared implementation notes

## Common Workflows

### Documenting API Endpoints

1. Open the request for an API endpoint
1. Go to Notes tab
1. Set privacy to **Shared**
1. Add notes about:
   - Expected request/response format
   - Authentication requirements
   - Common errors and solutions
   - Related endpoints

### Personal Reminders

1. Open a request you're working on
1. Go to Notes tab
1. Keep privacy as **Private** (default)
1. Add notes about:
   - Your implementation approach
   - Things to check later
   - Personal debugging notes

### Cloning Requests with Notes

**Scenario**: You want to clone a request but keep your private notes private

- **Private notes**: Not copied to cloned request (cloned request has empty notes)
- **Shared notes**: Copied to cloned request with privacy setting preserved

**Example**:

- Original request has shared notes: "API requires OAuth2 token"
- Clone the request
- Cloned request also has: "API requires OAuth2 token" (shared)

## Sync Behavior

### Git Sync

**Private Notes**:

- Excluded from Git commits
- Remain local-only
- Not visible in Git history

**Shared Notes**:

- Included in Git commits
- Visible in Git history
- Synced to team members who pull

### Cloud Sync

**Private Notes**:

- Excluded from cloud uploads
- Remain local-only
- Not visible to team members

**Shared Notes**:

- Included in cloud uploads
- Visible to team members
- Synced across devices

### Local Vault

- All notes remain local-only
- Privacy setting has no effect (but still stored)
- No sync operations performed

## Changing Privacy Settings

### From Private to Shared

1. Toggle privacy from Private to Shared
1. Notes become eligible for sync
1. Next sync operation will include notes
1. Team members will see notes after syncing

### From Shared to Private

1. Toggle privacy from Shared to Private
1. Notes excluded from future syncs
1. Existing synced notes remain in remote (not deleted)
1. Future changes to notes won't be synced

**Important**: Toggling to private doesn't delete already-synced notes. They remain in Git/Cloud but won't be updated.

## Import/Export

### Exporting Requests

**Private Notes**:

- Excluded from export by default
- Can be included if "Include private notes" option is selected

**Shared Notes**:

- Always included in export

### Importing Requests

**From External Formats** (Postman, OpenAPI, HAR):

- No notes imported
- Notes field is empty
- Privacy defaults to Private

**From Insomnia Format**:

- Notes preserved with original content
- Privacy setting preserved
- Maintains original privacy intent

## Conflict Resolution

When pulling from Git Sync or Cloud Sync:

1. If remote has different notes than local, a conflict is detected
1. You'll be prompted to choose:
   - **Keep Local**: Use your local notes
   - **Keep Remote**: Use remote notes
1. Your choice is applied and synced

**Tip**: Review both versions before choosing - you may want to manually combine important information.

## Tips and Best Practices

1. **Use Private for Personal Notes**: Keep implementation details, debugging notes, and personal reminders as private
1. **Use Shared for Team Documentation**: Document API behavior, authentication, and common issues as shared
1. **Review Before Sharing**: Check notes content before toggling to shared
1. **Keep Notes Concise**: While 100,000 characters are supported, concise notes are more useful
1. **Update Shared Notes Regularly**: Keep shared notes up-to-date for team benefit

## Troubleshooting

### Notes Not Syncing

**Check**:

1. Privacy setting is set to **Shared** (not Private)
1. You're using Git Sync or Cloud Sync (not Local Vault)
1. Sync operation completed successfully

### Notes Missing After Clone

**Cause**: Original request had private notes

**Solution**: Private notes are intentionally not copied. If you need the notes, copy them manually or change privacy to shared before cloning.

### Notes Not in Export

**Cause**: Notes are private and export didn't include private notes

**Solution**: Use "Include private notes" option when exporting, or change privacy to shared before exporting.

## Keyboard Shortcuts

- **Tab**: Switch between Notes textarea and privacy toggle
- **Ctrl+S / Cmd+S**: Save notes (though auto-save handles this)
- **Escape**: Close Notes tab (if applicable)

## Limitations

- Maximum 100,000 characters per notes field
- Plain text only (no rich text formatting)
- Single notes field per request (not separate private/shared notes)
- No version history for notes
- Privacy toggle affects future syncs, not past synced data
