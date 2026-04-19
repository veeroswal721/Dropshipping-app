
const { createClient } = require('@supabase/supabase-js');
const path = require('path');
const fs = require('fs');

// Simple helper to read env
function readEnv() {
  const envPath = path.resolve(__dirname, '../.env.local');
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf8');
  const env = {};
  content.split('\n').forEach(line => {
    const [key, ...value] = line.split('=');
    if (key) env[key.trim()] = value.join('=').trim();
  });
  return env;
}

const env = readEnv();
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkCustomers() {
  const { data, error } = await supabase
    .from('customers')
    .select('id, name, user_id');

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log(`Total customers: ${data.length}`);
  const withoutUser = data.filter(c => !c.user_id);
  console.log(`Customers without user_id: ${withoutUser.length}`);
  if (withoutUser.length > 0) {
    console.log('Sample without user_id:', withoutUser.slice(0, 5));
  }
}

checkCustomers();
