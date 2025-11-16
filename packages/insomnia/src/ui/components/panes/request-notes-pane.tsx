import React, { type FC, useCallback, useEffect, useRef, useState } from 'react';
import { TextArea } from 'react-aria-components';
import { useParams } from 'react-router';

import { useRequestPatcher } from '../../hooks/use-request';
import {
  type RequestLoaderData,
  useRequestLoaderData,
} from '../../../routes/organization.$organizationId.project.$projectId.workspace.$workspaceId.debug.request.$requestId';

interface Props {
  onTabChange?: () => void;
}

export const RequestNotesPane: FC<Props> = ({ onTabChange }) => {
  const { activeRequest } = useRequestLoaderData() as RequestLoaderData;
  const { requestId } = useParams() as { requestId: string };
  const patchRequest = useRequestPatcher();
  const [notes, setNotes] = useState(activeRequest?.notes || '');
  const [isSaving, setIsSaving] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const previousRequestIdRef = useRef<string | null>(null);
  const hasUnsavedChangesRef = useRef(false);

  // Update notes when request changes (request switch)
  useEffect(() => {
    // Save previous request's notes if there are unsaved changes and request changed
    if (requestId !== previousRequestIdRef.current && previousRequestIdRef.current !== null) {
      if (hasUnsavedChangesRef.current) {
        // Clear any pending timeout
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
        // Immediate save for request switch (save to previous request)
        const previousNotes = notes;
        patchRequest(previousRequestIdRef.current, { notes: previousNotes });
        hasUnsavedChangesRef.current = false;
      }
    }
    
    // Load current request's notes
    if (requestId !== previousRequestIdRef.current) {
      setNotes(activeRequest?.notes || '');
      previousRequestIdRef.current = requestId;
      setIsSaving(false);
    }
  }, [requestId, activeRequest?.notes, patchRequest, notes]);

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
      if (hasUnsavedChangesRef.current) {
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
        // Immediate save on tab switch
        patchRequest(requestId, { notes });
        hasUnsavedChangesRef.current = false;
      }
    };
  }, [notes, patchRequest, requestId]);

  const handleChange = useCallback(
    (value: string | React.ChangeEvent<HTMLTextAreaElement>) => {
      const stringValue = typeof value === 'string' ? value : value.target.value;
      setNotes(stringValue);
      saveNotes(stringValue);
    },
    [saveNotes],
  );

  const MAX_NOTES_LENGTH = 100000;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <div className="flex h-full flex-col p-4">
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

