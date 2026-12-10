import {createContext, useContext, type ReactNode} from 'react';

export const SkeletonContext = createContext(false);

type SkeletonBoundaryProps = Readonly<{
  isLoading: boolean;
  children: ReactNode;
}>;

export function SkeletonBoundary({isLoading, children}: SkeletonBoundaryProps) {
  return <SkeletonContext.Provider value={isLoading}>{children}</SkeletonContext.Provider>;
}

export function useSkeletonLoading() {
  return useContext(SkeletonContext);
}