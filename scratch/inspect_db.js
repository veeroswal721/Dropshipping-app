
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectTable() {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .limit(1);

  if (error) {
    console.error('Error fetching customers:', error);
    return;
  }

  if (data && data.length > 0) {
    console.log('Columns in customers table:', Object.keys(data[0]));
  } else {
    console.log('No data in customers table yet, but columns might still be accessible via RPC or I can try to fetch the schema if possible.');
    // Try to get a single row to see columns
    const { data: colData, error: colError } = await supabase
      .from('customers')
      .select('*')
      .limit(0);
    if (colError) {
       console.error('Error:', colError);
    } else {
       console.log('Table structure (keys):', colData);
    }
  }
}

inspectTable();
