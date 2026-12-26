import type { ComponentProps } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Skeleton } from './Skeleton';

type PageSkeletonProps = ComponentProps<typeof Skeleton> & {
  documentTitle: string;
};

export function PageSkeleton({ documentTitle, ...skeletonProps }: PageSkeletonProps) {
  useDocumentTitle(documentTitle);
  return <Skeleton {...skeletonProps} />;
}
