import classNames from 'classnames';
import React, { type FC, useCallback, useEffect, useRef, useState } from 'react';
import { Switch, TextArea } from 'react-aria-components';
import { useParams } from 'react-router';

import {
  type RequestLoaderData,
  useRequestLoaderData,
} from '../../../routes/organization.$organizationId.project.$projectId.workspace.$workspaceId.debug.request.$requestId';
import { useRequestPatcher } from '../../hooks/use-request';

interface Props {
  onTabChange?: () => void;
}

export const RequestNotesPane: FC<Props> = ({ onTabChange }) => {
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

  const handleChange = useCallback(
    (value: string | React.ChangeEvent<HTMLTextAreaElement>) => {
      const stringValue = typeof value === 'string' ? value : value.target.value;
      setNotes(stringValue);
      saveNotes(stringValue);
    },
    [saveNotes],
  );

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

  const isShared = notesPrivacy === 'shared';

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
          onChange={handleChange}
          placeholder="Add notes about this request..."
          className="flex h-full w-full resize-none rounded-sm border border-solid border-[--hl-md] bg-[--color-bg] p-2 text-sm text-[--color-font] outline-none transition-colors focus:border-[--color-surprise] focus:ring-1 focus:ring-[--color-surprise]"
          style={{ minHeight: '200px' }}
          maxLength={MAX_NOTES_LENGTH}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-[--hl]">
          <span>{isSaving ? 'Saving...' : notes.length > 0 ? 'Saved' : ''}</span>
          <span>
            {notes.length.toLocaleString()} / {MAX_NOTES_LENGTH.toLocaleString()} characters
          </span>
        </div>
      </div>
    </div>
  );
};
