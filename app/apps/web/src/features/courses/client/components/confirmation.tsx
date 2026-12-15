"use client";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigationGuard } from "nextjs-nav-guard";
import { useT } from "@/i18n/use-t";

const Confirmation = createContext<
  ((message: string) => Promise<boolean>) | null
>(null);
const Draft = createContext<{
  setDirty: (value: boolean) => void;
  isDirty: () => boolean;
} | null>(null);

export function useConfirmation() {
  const ask = useContext(Confirmation);
  if (!ask) throw new Error("Missing confirmation provider");
  return ask;
}

export function useDraftGuard(dirty: boolean) {
  const draft = useContext(Draft);
  useLayoutEffect(() => {
    if (!draft) return;
    draft.setDirty(dirty);
    return () => {
      draft.setDirty(false);
    };
  }, [draft, dirty]);
}

export function useSignOutGuard() {
  const draft = useContext(Draft),
    ask = useConfirmation(),
    t = useT();
  return async () => {
    if (!draft?.isDirty()) return true;
    if (!(await ask(t("courses.discardStudy")))) return false;
    draft.setDirty(false);
    return true;
  };
}

export function ConfirmationProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const dirty = useRef(false);
  const draft = useMemo(
    () => ({
      setDirty(value: boolean) {
        dirty.current = value;
      },
      isDirty() {
        return dirty.current;
      },
    }),
    [],
  );
  const resolve = useRef<((accepted: boolean) => void) | null>(null);
  const [message, setMessage] = useState("");
  const ask = useCallback(
    (text: string) =>
      new Promise<boolean>((done) => {
        if (resolve.current || !dialog.current) return done(false);
        resolve.current = done;
        setMessage(text);
        dialog.current.showModal();
      }),
    [],
  );
  useNavigationGuard({
    enabled: ({ type }) => type !== "refresh" && draft.isDirty(),
    confirm: ({ type }) =>
      type === "beforeunload" ? false : ask(t("courses.discardStudy")),
  });
  function finish(answer: boolean) {
    dialog.current?.close();
    resolve.current?.(answer);
    resolve.current = null;
  }
  return (
    <Confirmation.Provider value={ask}>
      <Draft.Provider value={draft}>
        {children}
        <dialog
          ref={dialog}
          className="courseConfirmation"
          aria-labelledby="course-confirm-message"
          onCancel={(event) => {
            event.preventDefault();
            finish(false);
          }}
        >
          <p id="course-confirm-message">{message}</p>
          <div>
            <button className="textButton" onClick={() => finish(false)}>
              {t("courses.askCancel")}
            </button>
            <button className="cta ink" onClick={() => finish(true)}>
              {t("courses.askTitle")}
            </button>
          </div>
        </dialog>
      </Draft.Provider>
    </Confirmation.Provider>
  );
}
