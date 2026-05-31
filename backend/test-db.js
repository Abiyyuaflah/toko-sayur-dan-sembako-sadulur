require('dotenv').config();
const { Client } = require('pg');

async function testConnection() {
  console.log('Testing connection to:', process.env.DATABASE_URL.replace(/:([^:@]+)@/, ':****@'));
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('✅ Connection successful!');
    const res = await client.query('SELECT current_database(), current_user');
    console.log('Info:', res.rows[0]);
    await client.end();
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    if (err.message.includes('password authentication failed')) {
      console.log('\nTip: The password in your .env might be wrong.');
    }
  }
}

testConnection();
