import { ReactNode, Suspense } from "react";
import { PageErrorBoundary } from "@/components/error";
import { PageLoadingFallback } from "@/components/dependent/site-wide/PageLoadingFallback";

const PageWrapper = ({ children }: { children: ReactNode }) => {
  return (
    <PageErrorBoundary>
      <div className="flex flex-col px-2 pt-12 min-h-dvh bg-background pb-28">
        <Suspense fallback={<PageLoadingFallback />}>{children}</Suspense>
      </div>
    </PageErrorBoundary>
  );
};

export { PageWrapper };
