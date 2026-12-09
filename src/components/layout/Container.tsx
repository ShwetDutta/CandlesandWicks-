import React from 'react';

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const Container: React.FC<ContainerProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`mx-auto w-full max-w-[1280px] px-[clamp(20px,5vw,64px)] ${className}`}
    >
      {children}
    </div>
  );
};
