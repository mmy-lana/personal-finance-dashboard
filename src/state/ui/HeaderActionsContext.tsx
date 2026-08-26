'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

interface HeaderActionsContextValue {
  /** Controls currently rendered in the app header's action slot. */
  actions: ReactNode;
  setActions: (actions: ReactNode) => void;
}

const HeaderActionsContext = createContext<HeaderActionsContextValue>({
  actions: null,
  setActions: () => undefined,
});

export interface HeaderActionsProviderProps {
  children: ReactNode;
}

/**
 * Lets any page inject controls into the shared header without prop drilling.
 * The shell lives in the route-group layout, so it stays mounted across
 * navigation while each page swaps its own actions in/out on mount/unmount.
 *
 * Call sites must pass a memoized node (useMemo) so effect deps stay stable.
 */
export function HeaderActionsProvider({ children }: HeaderActionsProviderProps) {
  const [actions, setActions] = useState<ReactNode>(null);
  const value = useMemo<HeaderActionsContextValue>(() => ({ actions, setActions }), [actions]);

  return <HeaderActionsContext.Provider value={value}>{children}</HeaderActionsContext.Provider>;
}

export function useHeaderActionsContext(): HeaderActionsContextValue {
  return useContext(HeaderActionsContext);
}

/** Declares this page's header controls; cleared automatically on unmount. */
export function useHeaderActions(actions: ReactNode): void {
  const { setActions } = useHeaderActionsContext();

  useEffect(() => {
    setActions(actions);
    return () => setActions(null);
  }, [actions, setActions]);
}
