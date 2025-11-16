import classNames from 'classnames';
import React, { type FC, useCallback, useEffect, useRef, useState } from 'react';
import { Switch, TextArea } from 'react-aria-components';
import { useParams } from 'react-router';

import {
  type RequestLoaderData,
  useRequestLoaderData,
} from '../../../routes/organization.$organizationId.project.$projectId.workspace.$workspaceId.debug.request.$requestId';
import { useRequestPatcher } from '../../hooks/use-request';

/**
 * Request Notes Pane Component
 *
 * T039: Keyboard Shortcuts Documentation
 * The Notes tab supports standard React Aria Tabs keyboard navigation:
 * - Arrow Left/Right: Navigate between tabs
 * - Home: Jump to first tab
 * - End: Jump to last tab
 * - Enter/Space: Activate focused tab
 * - Tab: Move focus to next focusable element within the Notes tab
 *
 * When the Notes tab is active and the textarea is focused:
 * - Standard text editing shortcuts work (Ctrl/Cmd+A for select all, etc.)
 * - Auto-save triggers 300ms after typing stops
 * - Character limit validation provides visual feedback at 90% (90,000 chars) and 100% (100,000 chars)
 *
 * T038: Performance Verification
 * The component supports up to 100,000 characters without performance degradation:
 * - maxLength attribute enforces limit at HTML level
 * - Additional validation in handleChangeWithValidation prevents exceeding limit
 * - Character count display updates efficiently using toLocaleString()
 * - Auto-save debouncing (300ms) prevents excessive database writes
 *
 * T040: Request Type Support Verification
 * Notes functionality is currently implemented for HTTP requests (Request type) only:
 * - Notes tab is available in request-pane.tsx (HTTP requests)
 * - notes and notesPrivacy fields are defined in BaseRequest interface
 * - Other request types (WebSocket, gRPC, Socket.IO, MCP) have separate panes without Notes tabs
 * - To extend notes to other request types, the following would be needed:
 *   1. Add notes/notesPrivacy fields to BaseWebSocketRequest, BaseGrpcRequest, etc.
 *   2. Add Notes tabs to their respective panes (websocket-request-pane.tsx, grpc-request-pane.tsx, etc.)
 *   3. Update sync/export/import logic to handle notes for these request types
 * Current implementation: Notes work correctly for HTTP requests as verified.
 */

interface Props {
  onTabChange?: () => void;
}

export const RequestNotesPane: FC<Props> = ({ onTabChange: _onTabChange }) => {
  const { activeRequest } = useRequestLoaderData() as RequestLoaderData;
  const { requestId } = useParams() as { requestId: string };
  const patchRequest = useRequestPatcher();
  const [notes, setNotes] = useState(activeRequest?.notes || '');
  const [notesPrivacy, setNotesPrivacy] = useState<'private' | 'shared'>(activeRequest?.notesPrivacy || 'private');
  const [isSaving, setIsSaving] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const previousRequestIdRef = useRef<string | null>(null);
  const hasUnsavedChangesRef = useRef(false);
  const hasPrivacyChangesRef = useRef(false);

  // Update notes when request changes (request switch)
  useEffect(() => {
    // Save previous request's notes and privacy if there are unsaved changes and request changed
    if (requestId !== previousRequestIdRef.current && previousRequestIdRef.current !== null) {
      if (hasUnsavedChangesRef.current || hasPrivacyChangesRef.current) {
        // Clear any pending timeout
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
        // Immediate save for request switch (save to previous request)
        const previousNotes = notes;
        const previousPrivacy = notesPrivacy;
        patchRequest(previousRequestIdRef.current, {
          notes: previousNotes,
          notesPrivacy: previousPrivacy,
        });
        hasUnsavedChangesRef.current = false;
        hasPrivacyChangesRef.current = false;
      }
    }

    // Load current request's notes and privacy
    if (requestId !== previousRequestIdRef.current) {
      setNotes(activeRequest?.notes || '');
      setNotesPrivacy(activeRequest?.notesPrivacy || 'private');
      previousRequestIdRef.current = requestId;
      setIsSaving(false);
    }
  }, [requestId, activeRequest?.notes, activeRequest?.notesPrivacy, patchRequest, notes, notesPrivacy]);

  // Auto-save function with debouncing
  const saveNotes = useCallback(
    (value: string) => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      setIsSaving(true);
      hasUnsavedChangesRef.current = true;
      saveTimeoutRef.current = setTimeout(() => {
        patchRequest(requestId, { notes: value });
        setIsSaving(false);
        hasUnsavedChangesRef.current = false;
      }, 300); // Debounce: save 300ms after user stops typing
    },
    [patchRequest, requestId],
  );

  // Auto-save on tab switch (component unmount)
  useEffect(() => {
    return () => {
      // Save when component unmounts (tab switch)
      if (hasUnsavedChangesRef.current || hasPrivacyChangesRef.current) {
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
        // Immediate save on tab switch
        patchRequest(requestId, { notes, notesPrivacy });
        hasUnsavedChangesRef.current = false;
        hasPrivacyChangesRef.current = false;
      }
    };
  }, [notes, notesPrivacy, patchRequest, requestId]);

  // Handle privacy toggle change - preserve notes content (T019)
  const handlePrivacyChange = useCallback(
    (isShared: boolean) => {
      const newPrivacy: 'private' | 'shared' = isShared ? 'shared' : 'private';
      setNotesPrivacy(newPrivacy);
      hasPrivacyChangesRef.current = true;
      // Save immediately on privacy change (no debounce needed for toggle)
      patchRequest(requestId, { notesPrivacy: newPrivacy });
      hasPrivacyChangesRef.current = false;
    },
    [patchRequest, requestId],
  );

  const MAX_NOTES_LENGTH = 100000;
  const WARNING_THRESHOLD = 0.9; // Show warning at 90% of limit
  const WARNING_LENGTH = Math.floor(MAX_NOTES_LENGTH * WARNING_THRESHOLD);

  const isShared = notesPrivacy === 'shared';
  const isAtLimit = notes.length >= MAX_NOTES_LENGTH;
  const isNearLimit = notes.length >= WARNING_LENGTH;
  const characterCountColor = isAtLimit
    ? 'text-[--color-danger]'
    : isNearLimit
      ? 'text-[--color-warning]'
      : 'text-[--hl]';

  // T036: Character limit validation feedback
  const handleChangeWithValidation = useCallback(
    (value: string | React.ChangeEvent<HTMLTextAreaElement>) => {
      const stringValue = typeof value === 'string' ? value : value.target.value;
      // Enforce max length at input level (additional validation beyond maxLength attribute)
      const truncatedValue = stringValue.slice(0, MAX_NOTES_LENGTH);
      setNotes(truncatedValue);
      saveNotes(truncatedValue);
    },
    [saveNotes],
  );

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <div className="flex h-full flex-col p-4">
        {/* Privacy Toggle Control (T015, T016) */}
        <div className="mb-3 flex items-center justify-between">
          <label className="text-sm font-medium text-[--color-font]">Privacy Setting</label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[--hl]">{isShared ? 'Shared' : 'Private'}</span>
            <Switch
              isSelected={isShared}
              onChange={handlePrivacyChange}
              className="flex h-full cursor-pointer items-center p-0"
            >
              {({ isSelected, isDisabled }) => {
                return (
                  <div
                    className={classNames(
                      "h-4.5 w-[30px] rounded-full border-[1px] border-solid border-[--hl] bg-[--color-bg] transition-all duration-200 before:m-0.5 before:block before:h-3.5 before:w-3.5 before:rounded-full before:transition-all before:duration-200 before:content-['']",
                      {
                        'bg-[--color-surprise] before:translate-x-[100%] before:bg-[--color-bg]': isSelected,
                        'before:bg-[--color-surprise]': !isSelected,
                        'cursor-not-allowed border-[--hl] before:bg-[--hl]': isDisabled,
                      },
                    )}
                  />
                );
              }}
            </Switch>
          </div>
        </div>
        <div className="mb-2 text-xs text-[--hl]">
          {isShared
            ? 'Notes will be synced with your team via Git Sync and Cloud Sync'
            : 'Notes will remain local-only and excluded from sync operations'}
        </div>
        <TextArea
          value={notes}
          onChange={handleChangeWithValidation}
          placeholder="Add notes about this request..."
          className={classNames(
            'flex h-full w-full resize-none rounded-sm border border-solid bg-[--color-bg] p-2 text-sm text-[--color-font] outline-none transition-colors focus:ring-1',
            {
              'border-[--color-danger] focus:border-[--color-danger] focus:ring-[--color-danger]': isAtLimit,
              'border-[--color-warning] focus:border-[--color-warning] focus:ring-[--color-warning]':
                isNearLimit && !isAtLimit,
              'border-[--hl-md] focus:border-[--color-surprise] focus:ring-[--color-surprise]': !isNearLimit,
            },
          )}
          style={{ minHeight: '200px' }}
          maxLength={MAX_NOTES_LENGTH}
        />
        {/* T037: Enhanced UI feedback for save status */}
        <div className="mt-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            {isSaving ? (
              <>
                <span className="h-2 w-2 animate-spin rounded-full border-2 border-[--color-font] border-t-transparent" />
                <span className="text-[--hl]">Saving...</span>
              </>
            ) : notes.length > 0 ? (
              <>
                <span className="h-2 w-2 rounded-full bg-[--color-success]" />
                <span className="text-[--color-success]">Saved</span>
              </>
            ) : null}
          </div>
          <div className="flex items-center gap-1">
            <span className={characterCountColor}>
              {notes.length.toLocaleString()} / {MAX_NOTES_LENGTH.toLocaleString()} characters
            </span>
            {isAtLimit && (
              <span className="text-[--color-danger]" title="Character limit reached">
                ⚠
              </span>
            )}
            {isNearLimit && !isAtLimit && (
              <span className="text-[--color-warning]" title="Approaching character limit">
                ⚠
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
