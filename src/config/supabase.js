// Import polyfill for React Native
import 'react-native-url-polyfill/auto';

// Import storage for user session
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import Supabase
import { createClient } from '@supabase/supabase-js';

// Get Supabase information from .env file
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;

const supabaseKey =
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Create connection to Supabase
export const supabase = createClient(
    supabaseUrl,
    supabaseKey,
    {
        auth: {
            storage: AsyncStorage,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: false
        }
    }
);