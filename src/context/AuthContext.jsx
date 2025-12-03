import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const AuthContext = createContext({
  user: null,
  loading: true,
  signIn: async () => { },
  signUp: async () => { },
  signOut: async () => { },
  signInWithProvider: async () => { }
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const getSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;

        const currentUser = data?.session?.user ?? null;

        // Validate email domain for existing sessions
        if (currentUser) {
          const email = currentUser.email || '';
          const emailDomain = email.split('@')[1]?.toLowerCase();

          if (emailDomain !== 'newtral.io') {
            console.warn('Unauthorized domain in existing session:', email);

            // Sign out non-blocking (don't await) to prevent hanging
            supabase.auth.signOut().catch(err => console.error('Error signing out:', err));

            setUser(null);
            setLoading(false); // CRITICAL: Always clear loading state immediately
            return;
          }
        }

        setUser(currentUser);
      } catch (err) {
        console.error("Error fetching session:", err);
        setUser(null); // Clear user on error
      } finally {
        if (mounted) setLoading(false); // Always clear loading state
      }
    };

    getSession();

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      const currentUser = session?.user ?? null;

      console.log('🔐 Auth state changed:', event, currentUser?.email);

      // Validate email domain for all sign-in events
      if (currentUser && event === 'SIGNED_IN') {
        const email = currentUser.email || '';
        const emailDomain = email.split('@')[1]?.toLowerCase();
        console.log('✅ User signed in with email:', email, '| Domain:', emailDomain);

        // Check if email domain is exactly newtral.io
        if (emailDomain !== 'newtral.io') {
          console.error('❌ UNAUTHORIZED DOMAIN:', email, '| Expected: newtral.io | Got:', emailDomain);
          console.log('🚫 Signing out user - only @newtral.io emails are allowed');

          // Note: Database trigger should prevent this, but this is a backup
          // Sign out the user silently (database trigger already showed error)
          try {
            await supabase.auth.signOut();
          } catch (signOutError) {
            console.error('Error during sign out:', signOutError);
          }

          setUser(null);
          setLoading(false);
          return;
        }

        console.log('✅ Domain validated successfully:', email);
      }

      // Handle sign-out events
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
      } else {
        setUser(currentUser);
      }
    });

    return () => {
      mounted = false;
      try {
        listener?.subscription?.unsubscribe();
      } catch (e) {
      }
    };
  }, []);

  // signIn using email + password
  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  };

  // signUp using email + password (optional)
  const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) throw error;
    return data;
  };

  // signOut
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  // sign in with OAuth provider (google, github, etc.)
  const signInWithProvider = async (provider, redirectTo) => {
    const redirect = redirectTo ?? window.location.origin;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: redirect
      }
    });
    if (error) throw error;
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, signInWithProvider }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
