import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  glass?: boolean;
}

export function Card({
  children,
  className = '',
  hoverable = true,
  glass = true,
  ...props
}: CardProps) {
  const cardClass = `${
    glass ? 'glass-card' : 'bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800'
  } rounded-xl shadow-sm ${
    hoverable ? 'hover:-translate-y-1 hover:shadow-lg transition-all duration-300' : ''
  } overflow-hidden ${className}`;

  return (
    <div className={cardClass} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-5 pb-3 flex flex-col gap-1.5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={`text-lg font-bold text-gray-900 dark:text-white leading-tight ${className}`} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '', ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={`text-xs text-gray-500 dark:text-slate-400 ${className}`} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-5 pt-0 text-sm text-gray-600 dark:text-slate-300 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-5 pt-0 border-t border-gray-100/50 dark:border-slate-800/30 flex items-center justify-between ${className}`} {...props}>
      {children}
    </div>
  );
}
