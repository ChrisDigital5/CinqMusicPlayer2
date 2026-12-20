const { supabase } = require('./supabase');

async function addPremiumFields() {
  const { error } = await supabase.from('profiles').select('id').limit(1);
  
  if (error?.message.includes('does not exist')) {
    // Create profiles table if it doesn't exist
    await supabase.rpc('create_profiles_table');
  }

  // Add premium fields
  const { error: alterError } = await supabase.rpc('add_premium_fields');
  
  if (alterError) {
    console.error('Error adding premium fields:', alterError);
    return false;
  }
  
  return true;
}

module.exports = { addPremiumFields };
