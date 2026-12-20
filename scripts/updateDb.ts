const { addPremiumFields } = require('../src/lib/updateDatabase');

async function main() {
  console.log('Adding premium fields to database...');
  const success = await addPremiumFields();
  if (success) {
    console.log('Database updated successfully!');
  } else {
    console.error('Failed to update database');
    process.exit(1);
  }
}

main();
