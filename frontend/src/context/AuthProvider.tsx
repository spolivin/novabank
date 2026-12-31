import { useEffect, useState } from "react";

import type { User } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";

import { AuthContext } from "./authContext";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signOut() {
    // The default scope is "global", which would also sign out everyone else
    // sharing the demo account.
    await supabase.auth.signOut({ scope: "local" });
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
