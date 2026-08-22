import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Parse .env manually
const envContent = fs.readFileSync(path.resolve(process.cwd(), '.env'), 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const [key, ...rest] = line.split('=');
  if (key?.trim()) env[key.trim()] = rest.join('=').trim();
});

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function seed() {
  console.log('🗑️  Clearing existing data...');

  // 1. Clear in dependency order (replies → discussions → tasks → users)
  await supabase.from('replies').delete().neq('id', 0);
  await supabase.from('discussions').delete().neq('id', 0);
  await supabase.from('tasks').delete().neq('id', 0);
  await supabase.from('users').delete().neq('id', 'PLACEHOLDER_THAT_MATCHES_NOTHING');
  // Supabase requires a filter — delete all by matching any truthy column
  const { error: uDelErr } = await supabase.from('users').delete().gte('created_at', '2000-01-01');
  if (uDelErr) console.error('Users delete error:', uDelErr.message);

  console.log('✅ Old data cleared.');

  // 2. Insert Users
  const users = [
    { id: 'admin',       name: 'Admin Manager',     pass: 'adminpassword', role: 'manager', avatar: 'A', points: 0, tasks: 0 },
    { id: 'test',        name: 'Mahaprasad Behera',  pass: 'test123',       role: 'user',    avatar: 'M', points: 2800, tasks: 0 },
    { id: 'tester_jane', name: 'Jane Smith',         pass: 'testpassword',  role: 'user',    avatar: 'J', points: 1500, tasks: 0 },
    { id: 'tester_john', name: 'John Doe',           pass: 'testpassword',  role: 'user',    avatar: 'J', points: 800,  tasks: 0 },
  ];

  const { error: uErr } = await supabase.from('users').insert(users);
  if (uErr) { console.error('❌ Users insert error:', uErr.message); return; }
  console.log('✅ Users seeded:', users.map(u => u.id).join(', '));

  // 3. Insert Tasks
  const tasks = [
    // Completed tasks for 'test' user (totals 2800 pts)
    { title: 'Dynamic XPath Strategy', description: 'Implement a dynamic XPath strategy to handle tables where the row index changes but the text content is constant.', assigned_to: 'test', status: 'completed', proof: 'https://github.com/test/xpath-strategy', points_awarded: 1200, challenge_id: 'sel-1' },
    { title: 'Failure Screenshots Utility', description: 'Create a utility to capture screenshots automatically only on test failure using a TestNG/JUnit listener.', assigned_to: 'test', status: 'completed', proof: 'https://github.com/test/screenshot-util', points_awarded: 1600, challenge_id: 'sel-2' },
    // Pending tasks for 'test' user
    { title: 'Fluent Wait Mechanism', description: 'Implement a Fluent Wait mechanism to handle elements that appear only after an unpredictable backend delay.', assigned_to: 'test', status: 'pending', proof: null, points_awarded: 0, challenge_id: 'sel-4' },
    // Completed tasks for 'tester_jane'
    { title: 'Multi-Window Management', description: 'Automate a multi-window scenario where a user clicks a link, performs an action in a new tab, and returns to the parent window.', assigned_to: 'tester_jane', status: 'completed', proof: 'https://github.com/jane/multiwindow', points_awarded: 900, challenge_id: 'sel-3' },
    { title: 'Playwright API Mocking', description: 'Use Playwright route interception to mock an API response and verify the UI renders correctly without a live backend.', assigned_to: 'tester_jane', status: 'completed', proof: 'https://github.com/jane/api-mock', points_awarded: 600, challenge_id: 'pw-1' },
    // Pending task for 'tester_jane'
    { title: 'Cucumber Step Definitions', description: 'Write step definitions for a Cucumber BDD suite covering the login, product search, and checkout user journeys.', assigned_to: 'tester_jane', status: 'pending', proof: null, points_awarded: 0, challenge_id: 'cuc-1' },
    // Submitted task for 'tester_john' (awaiting review)
    { title: 'Appium Mobile Test Suite', description: 'Create an Appium test suite that validates the login and home screen on both iOS and Android simulators.', assigned_to: 'tester_john', status: 'submitted', proof: 'https://github.com/john/appium-suite', points_awarded: 0, challenge_id: 'app-1' },
    // Pending task for 'tester_john'
    { title: 'Dynamic XPath Strategy', description: 'Implement a dynamic XPath strategy to handle tables where the row index changes but the text content is constant.', assigned_to: 'tester_john', status: 'pending', proof: null, points_awarded: 0, challenge_id: 'sel-1' },
  ];

  const { error: tErr } = await supabase.from('tasks').insert(tasks);
  if (tErr) { console.error('❌ Tasks insert error:', tErr.message); return; }
  console.log('✅ Tasks seeded:', tasks.length, 'tasks inserted.');

  // 4. Insert Discussions
  const discussions = [
    { author: 'system', author_name: 'Automation Bot 🤖', text: '🎉 ACHIEVEMENT: Mahaprasad Behera completed "Dynamic XPath Strategy" and earned 1200 points! 🚀' },
    { author: 'system', author_name: 'Automation Bot 🤖', text: '🎉 ACHIEVEMENT: Mahaprasad Behera completed "Failure Screenshots Utility" and earned 1600 points! 🚀' },
    { author: 'system', author_name: 'Automation Bot 🤖', text: '🎉 ACHIEVEMENT: Jane Smith completed "Multi-Window Management" and earned 900 points! 🚀' },
    { author: 'test',        author_name: 'Mahaprasad Behera', text: 'Has anyone tried running Playwright tests in parallel on GitHub Actions? I keep hitting timeout issues on headless Chrome.' },
    { author: 'tester_jane', author_name: 'Jane Smith', text: 'For Appium tests, make sure your appium-server version matches the UiAutomator2 driver version. Caused me 2 days of debugging 😅' },
    { author: 'tester_john', author_name: 'John Doe', text: 'What is the best way to handle dynamic dropdowns in Selenium? XPath with contains() or CSS selectors?' },
  ];

  const { error: dErr } = await supabase.from('discussions').insert(discussions);
  if (dErr) { console.error('❌ Discussions insert error:', dErr.message); return; }
  console.log('✅ Discussions seeded:', discussions.length, 'posts inserted.');

  console.log('\n🎉 Database seeded successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Login ID   | Password      | Role');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  admin      | adminpassword | Manager');
  console.log('  test       | test123       | Engineer');
  console.log('  tester_jane| testpassword  | Engineer');
  console.log('  tester_john| testpassword  | Engineer');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

seed().catch(console.error);
