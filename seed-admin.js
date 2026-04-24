import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

// Admin credentials - modify these as needed
const ADMIN_ACCOUNTS = [
  {
    email: 'admin@iiitg.edu',
    password: 'Admin@123',
    name: 'System Administrator',
  },
  {
    email: 'director@iiitg.edu',
    password: 'Director@123',
    name: 'Campus Director',
  },
];

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seedAdmins() {
  console.log('🔐 Starting Admin Seeding Process...\n');

  for (const admin of ADMIN_ACCOUNTS) {
    try {
      console.log(`Creating admin: ${admin.email}`);

      // Step 1: Check if user already exists
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', admin.email)
        .maybeSingle();

      if (existingUser) {
        console.log(`  ⚠️  Admin already exists: ${admin.email}`);
        console.log(`  ID: ${existingUser.id}\n`);
        continue;
      }

      // Step 2: Create auth user via Supabase
      console.log(`  → Signing up as student first...`);
      const { data: authData, error: authError } = await supabase.auth.signUpWithPassword({
        email: admin.email,
        password: admin.password,
      });

      if (authError) {
        console.error(`  ❌ Auth error: ${authError.message}`);
        continue;
      }

      const userId = authData.user?.id;
      if (!userId) {
        console.error(`  ❌ No user ID returned`);
        continue;
      }

      // Step 3: Update profile to admin role
      console.log(`  → Promoting to admin role...`);
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: 'admin', verified: true })
        .eq('id', userId);

      if (updateError) {
        console.error(`  ❌ Update error: ${updateError.message}`);
        continue;
      }

      console.log(`  ✅ Admin created successfully!`);
      console.log(`  Email: ${admin.email}`);
      console.log(`  Password: ${admin.password}`);
      console.log(`  User ID: ${userId}\n`);

      // Sign out after creating admin
      await supabase.auth.signOut();

    } catch (err) {
      console.error(`❌ Error creating admin ${admin.email}:`, err);
    }
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Admin Seeding Complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('🔑 Admin Login Credentials:');
  ADMIN_ACCOUNTS.forEach((admin) => {
    console.log(`  Email: ${admin.email}`);
    console.log(`  Password: ${admin.password}\n`);
  });
}

seedAdmins();
