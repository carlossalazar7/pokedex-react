import { useState } from 'react';

/** Reinicia el borrador durante el render si cambia la URL; con `key` se perdería el foco. */
export function useSyncedDraft(source: string): [string, (draft: string) => void] {
  const [draft, setDraft] = useState(source);
  const [lastSource, setLastSource] = useState(source);
  if (source !== lastSource) {
    setLastSource(source);
    setDraft(source);
  }
  return [draft, setDraft];
}
