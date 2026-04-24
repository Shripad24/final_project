import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function fetchAdminDetails() {
  try {
    console.log('Fetching admin profiles...\n');
    
    const { data: adminProfiles, error } = await supabase
      .from('profiles')
      .select('id, email, role, name, verified, created_at')
      .eq('role', 'admin');

    if (error) {
      console.error('Error fetching admin profiles:', error);
      return;
    }

    if (!adminProfiles || adminProfiles.length === 0) {
      console.log('❌ No admin profiles found in the database.');
      console.log('\nTo create an admin account:');
      console.log('1. Sign up as a student through the app');
      console.log('2. Get the user ID from Supabase Dashboard > Authentication > Users');
      console.log('3. Run this SQL in Supabase SQL Editor:');
      console.log(`
UPDATE profiles
SET role = 'admin'
WHERE id = 'YOUR_USER_ID_HERE';
      `);
      return;
    }

    console.log('✅ Found admin profiles:\n');
    adminProfiles.forEach((admin, index) => {
      console.log(`Admin ${index + 1}:`);
      console.log(`  Email: ${admin.email}`);
      console.log(`  Name: ${admin.name}`);
      console.log(`  ID: ${admin.id}`);
      console.log(`  Verified: ${admin.verified}`);
      console.log(`  Created: ${new Date(admin.created_at).toLocaleString()}`);
      console.log('');
    });

    console.log('🔐 Use these email(s) to login to the Admin Portal.');
    console.log('You\'ll need the password that was used during registration.');

  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

fetchAdminDetails();
