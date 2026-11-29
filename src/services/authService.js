// Import Supabase connection
import { supabase } from '../config/supabase';

// Login user with email and password
export async function loginUser(email, password) {

    const { data, error } =
        await supabase.auth.signInWithPassword({
            email: email.trim(),
            password: password
        });

    return { data, error };
}

// Create new user account
export async function registerUser(name, email, password) {

    const { data, error } =
        await supabase.auth.signUp({
            email: email.trim(),
            password: password,
            options: {
                data: {
                    full_name: name.trim()
                }
            }
        });

    return { data, error };
}

// Logout current user
export async function logoutUser() {

    const { error } = await supabase.auth.signOut();

    return { error };
}

// Get current user session
export async function getSession() {

    const { data, error } =
        await supabase.auth.getSession();

    return { data, error };
}