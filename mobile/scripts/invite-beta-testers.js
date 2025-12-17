#!/usr/bin/env node

/**
 * Beta Tester Invitation Script
 * 
 * This script helps manage beta tester invitations for both iOS (TestFlight)
 * and Android (Google Play Internal Testing).
 * 
 * Usage:
 *   node scripts/invite-beta-testers.js --platform ios --emails email1@example.com,email2@example.com
 *   node scripts/invite-beta-testers.js --platform android --emails email1@example.com,email2@example.com
 *   node scripts/invite-beta-testers.js --platform all --file testers.csv
 */

const fs = require('fs');
const path = require('path');

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    platform: 'all',
    emails: [],
    file: null,
    group: 'general',
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--platform':
      case '-p':
        options.platform = args[++i];
        break;
      case '--emails':
      case '-e':
        options.emails = args[++i].split(',').map(e => e.trim());
        break;
      case '--file':
      case '-f':
        options.file = args[++i];
        break;
      case '--group':
      case '-g':
        options.group = args[++i];
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
      default:
        console.error(`Unknown option: ${args[i]}`);
        printHelp();
        process.exit(1);
    }
  }

  return options;
}

function printHelp() {
  console.log(`
Beta Tester Invitation Script

Usage:
  node scripts/invite-beta-testers.js [options]

Options:
  -p, --platform <platform>  Platform to invite testers for (ios, android, all)
  -e, --emails <emails>      Comma-separated list of email addresses
  -f, --file <file>          CSV file with tester information
  -g, --group <group>        Tester group (internal, early-adopters, general)
  -h, --help                 Show this help message

Examples:
  # Invite single tester to iOS
  node scripts/invite-beta-testers.js -p ios -e tester@example.com

  # Invite multiple testers to both platforms
  node scripts/invite-beta-testers.js -p all -e "test1@example.com,test2@example.com"

  # Invite testers from CSV file
  node scripts/invite-beta-testers.js -p all -f testers.csv

CSV Format:
  email,name,group,platform
  john@example.com,John Doe,internal,ios
  jane@example.com,Jane Smith,early-adopters,android
  `);
}

// Read testers from CSV file
function readTestersFromFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    
    const testers = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const tester = {};
      headers.forEach((header, index) => {
        tester[header] = values[index];
      });
      testers.push(tester);
    }
    
    return testers;
  } catch (error) {
    console.error(`Error reading file: ${error.message}`);
    process.exit(1);
  }
}

// Generate invitation email content
function generateInvitationEmail(tester, platform) {
  const name = tester.name || 'Beta Tester';
  
  let platformInstructions = '';
  if (platform === 'ios' || platform === 'all') {
    platformInstructions += `
iOS (TestFlight):
1. Install TestFlight from the App Store
2. Click the invitation link in your email
3. Accept the invitation and install Housemate
`;
  }
  
  if (platform === 'android' || platform === 'all') {
    platformInstructions += `
Android (Google Play):
1. Click the opt-in link: [INSERT_LINK]
2. Accept the invitation
3. Install Housemate from the Play Store
`;
  }

  return `
Subject: You're Invited to Beta Test Housemate!

Hi ${name},

Thank you for joining the Housemate beta testing program! We're excited to have you help us build a better roommate and housing platform.

Getting Started:
${platformInstructions}

What We Need From You:
- Test all major features (matching, messaging, listings)
- Report any bugs or issues you encounter
- Share your honest feedback about the user experience
- Try to break things! We want to find issues before launch

How to Provide Feedback:
- In-app: Settings > Send Feedback
- Email: beta@housemate.app

Beta Testing Guidelines:
- This is a pre-release version, expect some bugs
- Your data may be reset between builds
- Don't share screenshots or details publicly

Thank you for your help!

The Housemate Team
  `.trim();
}

// Save invitation emails to file
function saveInvitations(invitations, outputDir) {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outputFile = path.join(outputDir, `invitations-${timestamp}.txt`);
  
  const content = invitations.map(inv => {
    return `
${'='.repeat(80)}
TO: ${inv.email}
GROUP: ${inv.group}
PLATFORM: ${inv.platform}
${'='.repeat(80)}

${inv.emailContent}

`;
  }).join('\n');

  fs.writeFileSync(outputFile, content);
  console.log(`\nInvitation emails saved to: ${outputFile}`);
}

// Generate TestFlight invitation instructions
function generateTestFlightInstructions(emails) {
  console.log('\n' + '='.repeat(80));
  console.log('iOS TestFlight Invitation Instructions');
  console.log('='.repeat(80));
  console.log('\n1. Go to App Store Connect (https://appstoreconnect.apple.com)');
  console.log('2. Select your app');
  console.log('3. Go to TestFlight tab');
  console.log('4. Click on "External Testing" or create a new group');
  console.log('5. Click "Add Testers"');
  console.log('6. Enter the following email addresses:\n');
  emails.forEach(email => console.log(`   - ${email}`));
  console.log('\n7. Click "Add" to send invitations');
  console.log('\nTesters will receive an email with installation instructions.');
}

// Generate Google Play invitation instructions
function generateGooglePlayInstructions(emails) {
  console.log('\n' + '='.repeat(80));
  console.log('Android Google Play Internal Testing Instructions');
  console.log('='.repeat(80));
  console.log('\n1. Go to Google Play Console (https://play.google.com/console)');
  console.log('2. Select your app');
  console.log('3. Go to Testing > Internal testing');
  console.log('4. Click "Testers" tab');
  console.log('5. Create or select an email list');
  console.log('6. Add the following email addresses:\n');
  emails.forEach(email => console.log(`   - ${email}`));
  console.log('\n7. Save the email list');
  console.log('8. Copy the opt-in URL from the "How testers join" section');
  console.log('9. Send the opt-in URL to testers via email');
  console.log('\nTesters must click the opt-in URL to access the beta.');
}

// Main function
function main() {
  const options = parseArgs();
  
  console.log('Housemate Beta Tester Invitation Tool');
  console.log('=====================================\n');

  // Get list of testers
  let testers = [];
  if (options.file) {
    console.log(`Reading testers from file: ${options.file}`);
    testers = readTestersFromFile(options.file);
  } else if (options.emails.length > 0) {
    testers = options.emails.map(email => ({
      email,
      name: email.split('@')[0],
      group: options.group,
      platform: options.platform,
    }));
  } else {
    console.error('Error: No testers specified. Use --emails or --file option.');
    printHelp();
    process.exit(1);
  }

  console.log(`\nFound ${testers.length} tester(s) to invite`);

  // Filter testers by platform
  const iosTesters = testers.filter(t => 
    !t.platform || t.platform === 'ios' || t.platform === 'all' || options.platform === 'ios' || options.platform === 'all'
  );
  const androidTesters = testers.filter(t => 
    !t.platform || t.platform === 'android' || t.platform === 'all' || options.platform === 'android' || options.platform === 'all'
  );

  // Generate invitation emails
  const invitations = testers.map(tester => ({
    email: tester.email,
    group: tester.group || options.group,
    platform: tester.platform || options.platform,
    emailContent: generateInvitationEmail(tester, tester.platform || options.platform),
  }));

  // Save invitations to file
  const outputDir = path.join(__dirname, '..', 'beta-invitations');
  saveInvitations(invitations, outputDir);

  // Generate platform-specific instructions
  if (iosTesters.length > 0) {
    generateTestFlightInstructions(iosTesters.map(t => t.email));
  }

  if (androidTesters.length > 0) {
    generateGooglePlayInstructions(androidTesters.map(t => t.email));
  }

  console.log('\n' + '='.repeat(80));
  console.log('Next Steps:');
  console.log('='.repeat(80));
  console.log('1. Follow the platform-specific instructions above');
  console.log('2. Send the generated invitation emails to testers');
  console.log('3. Monitor tester adoption in respective consoles');
  console.log('4. Collect feedback through in-app forms and email');
  console.log('\nHappy testing! 🚀\n');
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = {
  parseArgs,
  readTestersFromFile,
  generateInvitationEmail,
  generateTestFlightInstructions,
  generateGooglePlayInstructions,
};
