import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { HandEyeConfig, ModeResult, PracticeId } from '../features/handEye/types';

export interface PracticeSession {
  id: number; practice: PracticeId; config: HandEyeConfig; difficulty: number; results: ModeResult[]; autoStart: boolean;
}
interface SessionContextValue {
  session: PracticeSession | null;
  begin: (practice: PracticeId, config: HandEyeConfig, difficulty: number, autoStart?: boolean) => void;
  record: (result: ModeResult) => void;
  clear: () => void;
}
const SessionContext = createContext<SessionContextValue | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<PracticeSession | null>(null);
  const begin = (practice: PracticeId, config: HandEyeConfig, difficulty: number, autoStart = true) =>
    setSession({ id: performance.now(), practice, config: structuredClone(config), difficulty, results: [], autoStart });
  const record = (result: ModeResult) => setSession(current => current ? { ...current, results: [...current.results.filter(item => item.mode !== result.mode), result] } : null);
  return <SessionContext.Provider value={{ session, begin, record, clear: () => setSession(null) }}>{children}</SessionContext.Provider>;
}
export function usePracticeSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('SessionProvider is missing');
  return context;
}
