"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading, configured, isDemoSession } = useAuth();

  useEffect(() => {
    if (configured && !isDemoSession && !loading && !user) {
      router.replace("/prihlaseni");
    }
  }, [configured, isDemoSession, loading, user, router]);

  if (configured && !isDemoSession && (loading || !user)) {
    return (
      <div className="min-h-dvh bg-[#09090b] flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4">
          <div className="h-12 rounded-xl border border-white/[0.07] bg-[#111113] animate-pulse" />
          <div className="h-32 rounded-xl border border-white/[0.07] bg-[#111113] animate-pulse" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}