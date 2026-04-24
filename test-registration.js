import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testRegistration() {
  console.log('🔍 Testing Student Registration Setup...\n');

  // Test 1: Check if profiles table exists
  console.log('Test 1: Checking profiles table...');
  const { data: profilesCheck, error: profilesError } = await supabase
    .from('profiles')
    .select('*', { head: true });

  if (profilesError) {
    console.log(`❌ Profiles table error: ${profilesError.message}`);
  } else {
    console.log('✅ Profiles table exists');
  }

  // Test 2: Test auth signup
  console.log('\nTest 2: Testing auth signup...');
  const testEmail = `test-${Date.now()}@university.edu`;
  const testPassword = 'TestPassword123';

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: testEmail,
    password: testPassword,
  });

  if (authError) {
    console.log(`❌ Auth signup error: ${authError.message}`);
    return;
  }

  console.log(`✅ Auth user created: ${testEmail}`);
  const userId = authData.user?.id;

  // Test 3: Insert into profiles (RLS test)
  console.log('\nTest 3: Testing profile insert (RLS policies)...');
  
  const { data: insertData, error: insertError } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      email: testEmail,
      role: 'student',
      name: 'Test Student',
      student_id: `TEST${Date.now()}`,
      verified: true,
    });

  if (insertError) {
    console.log(`❌ Profile insert error: ${insertError.message}`);
    console.log(`   Hint: This usually means RLS policies need adjustment`);
  } else {
    console.log('✅ Profile insert successful');
  }

  // Test 4: Query the profile
  console.log('\nTest 4: Querying inserted profile...');
  
  const { data: queryData, error: queryError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId);

  if (queryError) {
    console.log(`❌ Profile query error: ${queryError.message}`);
  } else if (queryData && queryData.length > 0) {
    console.log('✅ Profile query successful');
    console.log(`   Name: ${queryData[0].name}`);
    console.log(`   Role: ${queryData[0].role}`);
  }

  // Test 5: Cleanup (optional)
  console.log('\nTest 5: Cleaning up test user...');
  await supabase.auth.signOut();
  console.log('✅ Logged out');

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 Registration Tests Complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  if (!authError && !insertError && !queryError) {
    console.log('✅ ALL TESTS PASSED - Registration should work!');
  } else {
    console.log('❌ Some tests failed - see errors above');
  }
}

testRegistration();
