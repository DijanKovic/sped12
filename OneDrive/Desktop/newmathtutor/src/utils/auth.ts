import { User } from '@/types';
import { supabase, supabaseServer } from '@/lib/supabase';

// Client-side: Get current user
export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      return null;
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', data.user.id)
      .single();

    if (!profile) {
      return null;
    }

    const profileRecord = profile as any;

    return {
      id: data.user.id,
      email: data.user.email || '',
      name: profileRecord.name,
      roles: data.user.user_metadata?.roles || ['student'],
      stripe_customer_id: profileRecord.stripe_customer_id,
      has_used_trial: profileRecord.has_used_trial,
      created_at: data.user.created_at,
      updated_at: profileRecord.updated_at,
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

// SignUp user
export async function signUpUser(
  email: string,
  password: string,
  name: string,
  roles: string[]
) {
  try {
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          roles,
        },
      },
    });

    if (authError) throw authError;

    if (!authData.user) {
      throw new Error('No user returned from auth');
    }

    // Create user profile
    const userProfiles = supabase.from('user_profiles') as any;
    const { error: profileError } = await userProfiles
      .insert({
        user_id: authData.user.id,
        name,
      } as any);

    if (profileError) throw profileError;

    return { success: true, user: authData.user };
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
}

// Login user
export async function loginUser(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    return { success: true, user: data.user };
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

// Logout user
export async function logoutUser() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
}

// Server-side: Get user by ID
export async function getUserById(userId: string): Promise<User | null> {
  try {
    const authResponse = await supabaseServer.auth.admin.getUserById(userId);
    const authUser = authResponse.data?.user;

    if (!authUser) return null;

    const { data: profile } = await supabaseServer
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (!profile) return null;

    const profileRecord = profile as any;

    return {
      id: userId,
      email: authUser.email || '',
      name: profileRecord.full_name,
      roles: authUser.user_metadata?.roles || ['student'],
      stripe_customer_id: profileRecord.stripe_customer_id,
      has_used_trial: profileRecord.has_used_trial,
      created_at: authUser.created_at,
      updated_at: profileRecord.updated_at,
    };
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}
