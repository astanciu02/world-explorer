const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://bucmugliwsthvdtznqyk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1Y211Z2xpd3N0aHZkdHpucXlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyMDAxOTAsImV4cCI6MjA5NDc3NjE5MH0.9NIveBUZa3G0o1SOHWMBWjXzDQrE9pd1tjXDZZsEYTQ';

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
  const { data, error } = await supabase
    .from('search_history')
    .select('*')
    .limit(1);
    
  if (error) {
    console.error(error);
  } else {
    console.log("search_history keys:", Object.keys(data[0] || {}));
    console.log("sample row:", data[0]);
  }
}

inspect();
