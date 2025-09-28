import React from 'react';

const Skeleton = React.forwardRef(({ className = '', ...props }, ref) => (
  <div
    ref={ref}
    className={`animate-pulse rounded-md bg-gray-100 ${className}`}
    {...props}
  />
));
Skeleton.displayName = 'Skeleton';

export { Skeleton };
