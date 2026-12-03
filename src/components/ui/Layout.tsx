// src/components/Layout.tsx
import React, { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
  title: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  return (
    <>
      <main className="flex-1 px-3 pb-3 overflow-y-auto ">
        {children}
      </main>
    </>
  );
};

export default Layout;