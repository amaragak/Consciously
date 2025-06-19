// Test Supabase Connection and Admin Auth
// Run this in browser console on the admin page to debug

console.log('Testing Supabase connection...')

// Check environment variables
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
console.log('Supabase Anon Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Present' : 'Missing')

// Test authentication
async function testAdminAuth() {
  try {
    console.log('Testing admin authentication...')
    
    const { createBrowserClient } = await import('@supabase/ssr')
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
    
    // Test sign in
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'mark@markxquadros.com',
      password: 'Kn0wledge@289!!'
    })
    
    console.log('Auth result:', { data, error })
    
    if (data.user) {
      console.log('✅ Authentication successful!')
      console.log('User email:', data.user.email)
      console.log('User ID:', data.user.id)
      
      // Test session
      const { data: session } = await supabase.auth.getSession()
      console.log('Session:', session)
      
      return true
    } else {
      console.log('❌ Authentication failed')
      return false
    }
  } catch (error) {
    console.error('❌ Test failed:', error)
    return false
  }
}

// Run the test
testAdminAuth().then(success => {
  if (success) {
    console.log('🎉 All tests passed! Admin auth should work.')
  } else {
    console.log('💥 Tests failed. Check your Supabase configuration.')
  }
})

// Instructions:
console.log(`
📋 DEBUGGING STEPS:

1. Open browser console on the admin page
2. Copy and paste this entire script
3. Check the output for any errors
4. Verify environment variables are present
5. Check if authentication succeeds

If authentication fails:
- Check your .env.local file
- Verify Supabase project settings
- Ensure admin user exists in Supabase Auth
`) 