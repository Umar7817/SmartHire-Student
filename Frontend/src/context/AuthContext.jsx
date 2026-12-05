
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { supabase } from '../lib/supabase.js';
import { ROLE_HOME } from '../roles.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const getUserProfile = async (authUser) => {
    if (!authUser) return null;

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', authUser.id)
      .single();

    if (error) {
      console.error('Profile fetch error:', error);
      throw error;
    }

    return {
      id: authUser.id,
      name: profile.full_name || authUser.user_metadata?.full_name || '',
      email: authUser.email,
      role: profile.role,
    };
  };

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (data.session?.user) {
          const profile = await getUserProfile(data.session.user);

          if (mounted) setUser(profile);
        }
      } catch (error) {
        console.error('Authentication initialization error:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        if (mounted) setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password, role = 'student') => {
    if (role !== 'student') {
      throw new Error('Only student login is available here.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) throw error;

    const profile = await getUserProfile(data.user);

    if (profile.role !== 'student') {
      await supabase.auth.signOut();
      throw new Error('This account is not registered as a student.');
    }

    setUser(profile);
    return profile;
  };

  const register = async (formData) => {
    const email = formData.email.trim().toLowerCase();
    const name = formData.name.trim();

    const { data, error } = await supabase.auth.signUp({
      email,
      password: formData.password,
      options: {
        data: {
          full_name: name,
          role: 'student',
        },
      },
    });

    if (error) throw error;

    if (!data.session || !data.user) {
      throw new Error(
        'Account created. Please confirm your email before logging in.'
      );
    }

    const profile = await getUserProfile(data.user);

    if (profile.role !== 'student') {
      throw new Error('Student profile could not be verified.');
    }

    setUser(profile);
    return profile;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    setUser(null);
  };

  const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase()
    );

    if (error) throw error;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    resetPassword,
    ROLE_HOME,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}
