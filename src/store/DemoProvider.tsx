import type { ReactNode } from 'react';
import { Context, useDemoState } from './demoSession';

export function DemoProvider({children}:{children:ReactNode}){
  const value=useDemoState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
