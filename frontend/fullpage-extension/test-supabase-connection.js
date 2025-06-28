// Simple test to verify Supabase connection
// Run this in the browser console when the extension is loaded

console.log('Testing Supabase connection...')

// Test 1: Check if supabase client is available
if (typeof supabase !== 'undefined') {
  console.log('✅ Supabase client is available')
} else {
  console.log('❌ Supabase client not found')
}

// Test 2: Try to fetch breaks
async function testBreaksQuery() {
  try {
    const { data, error, count } = await supabase
      .from('breaks')
      .select('*', { count: 'exact' })
      .eq('is_public', true)
      .limit(5)

    if (error) {
      console.log('❌ Error fetching breaks:', error)
      return
    }

    console.log('✅ Successfully fetched breaks:', data)
    console.log('📊 Total public breaks:', count)
    
    if (data && data.length > 0) {
      console.log('🎯 Sample break:', {
        id: data[0].id,
        title: data[0].title,
        break_type: data[0].break_type,
        duration: data[0].duration
      })
    }
  } catch (err) {
    console.log('❌ Exception fetching breaks:', err)
  }
}

// Test 3: Check authentication
async function testAuth() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      console.log('❌ Auth error:', error)
      return
    }

    if (user) {
      console.log('✅ User authenticated:', user.email)
    } else {
      console.log('⚠️ No user authenticated')
    }
  } catch (err) {
    console.log('❌ Exception checking auth:', err)
  }
}

// Run tests
console.log('Running Supabase tests...')
testAuth()
testBreaksQuery()

console.log('Tests completed. Check results above.') 