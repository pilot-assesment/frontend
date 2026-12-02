import type { ReactNode } from 'react';
import { SessionProvider } from './SessionContext';
import { AssessmentProvider } from '../features/assessment/pages';
import { StageTwoProvider } from '../features/stageTwo/pages';
export function Providers({ children }: { children: ReactNode }) { return <SessionProvider><AssessmentProvider><StageTwoProvider>{children}</StageTwoProvider></AssessmentProvider></SessionProvider>; }
