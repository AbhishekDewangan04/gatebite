import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useFbAuth } from "@/lib/fbAuth";
import { useData } from "@/lib/data";
import { ErrorState, Skeleton } from "@/components/ui/States";

function LoadingShell() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-10 sm:px-5 md:px-8">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-5 h-14 w-[62%] max-w-[520px] rounded-[16px]" />
      <Skeleton className="mt-8 h-4 w-[80%] max-w-[420px] rounded-full" />
      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Skeleton className="h-[210px]" />
        <Skeleton className="h-[210px]" />
        <Skeleton className="h-[210px]" />
      </div>
    </main>
  );
}

export default function Guard({ children }) {
  const { user, loading } = useFbAuth();
  const { loading: dataLoading, error, refetch } = useData();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/signin" });
  }, [loading, user, navigate]);

  if (loading || !user) return <LoadingShell />;
  if (dataLoading) return <LoadingShell />;
  if (error) {
    return (
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-10 sm:px-5 md:px-8">
        <ErrorState
          title="Could not load your drops"
          body="The connection dropped on the way to the gate. Try again."
          onRetry={() => refetch()}
        />
      </main>
    );
  }
  return children;
}