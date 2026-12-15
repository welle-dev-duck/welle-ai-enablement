import type { NavigationAction } from "../navigation.types";

export interface NavigationBlocker {
  hasUnsaved: boolean;
  save?: () => Promise<boolean>;
  recoverable?: boolean;
  discard?: () => void;
}

export interface NavigationBoundaryContext {
  register: (blocker: NavigationBlocker) => () => void;
  request: (action: NavigationAction) => void;
}
