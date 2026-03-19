import { ReactNode } from 'react';
import PreviewTopbar from './PreviewTopbar';

interface PreviewLayoutProps {
  children: ReactNode;
  environment: 'real' | 'project';
  onExit: () => void;
}

export default function PreviewLayout({ children, environment, onExit }: PreviewLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PreviewTopbar environment={environment} onExit={onExit} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
