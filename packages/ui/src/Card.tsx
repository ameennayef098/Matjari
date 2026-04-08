import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className, hover = false }: CardProps) {
  const baseStyles = 'bg-white dark:bg-slate-800 rounded-xl shadow-md overflow-hidden';
  const hoverStyles = hover ? 'cursor-pointer hover:shadow-xl transition-shadow' : '';
  
  const classes = twMerge(clsx(baseStyles, hoverStyles, className));
  
  return (
    <div className={classes}>
      {children}
    </div>
  );
}
