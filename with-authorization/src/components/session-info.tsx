"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SessionInfo() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  
  // Get session data using better-auth's useSession hook
  const { 
    data: session, 
    isPending, //loading state
    error, //error object
    refetch //refetch the session
  } = authClient.useSession();

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/signin"); // redirect to signin page
          },
        },
      });
      // If no onSuccess callback is triggered, redirect here
      router.push("/signin");
    } catch (error) {
      console.error("Sign out failed:", error);
    } finally {
      setIsSigningOut(false);
    }
  };

  // Don't render if no session or still loading
  if (!session || isPending) {
    return null;
  }

  return (
    <div className="absolute top-5 right-5 z-10 flex items-center gap-3">
      {/* User email */}
      <div className="text-sm text-black/[.6] dark:text-white/[.6] font-medium">
        {session.user?.email || ''} ({session.user?.id})
      </div>
      
      {/* Sign out button styled consistently with page buttons */}
      <button
        onClick={handleSignOut}
        disabled={isSigningOut}
        className={`
          rounded-full border border-solid border-black/[.08] dark:border-white/[.145] 
          transition-colors flex items-center justify-center 
          hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent 
          font-medium text-sm h-8 px-3
          ${isSigningOut ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        {isSigningOut ? 'signing out...' : 'sign out'}
      </button>
    </div>
  );
}