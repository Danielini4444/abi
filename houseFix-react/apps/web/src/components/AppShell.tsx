import type { PropsWithChildren } from 'react';
import NavBar from './NavBar';

export default function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
