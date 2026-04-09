const fetch = globalThis.fetch || require('node-fetch');

async function run() {
  try {
    console.log('GET /');
    let r = await fetch('http://localhost:4242/');
    console.log('status', r.status, 'body:', await r.text());

    console.log('\nPOST /auth/signup');
    r = await fetch('http://localhost:4242/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'test+1@example.com', password: 'password123', grade: '10', studentName: 'Test Student' })
    });
    console.log('status', r.status, 'body:', await r.text());

    console.log('\nPOST /auth/login');
    r = await fetch('http://localhost:4242/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test+1@example.com', password: 'password123' })
    });
    console.log('status', r.status, 'body:', await r.text());

    console.log('\nPOST /generate-meet');
    r = await fetch('http://localhost:4242/generate-meet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentEmail: 'test+1@example.com', tutorId: 'tutorA', sessionId: 'session1' })
    });
    console.log('status', r.status, 'body:', await r.text());

    console.log('\nPOST /create-checkout-session (without Stripe key)');
    r = await fetch('http://localhost:4242/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planName: 'Basic', userEmail: 'test+1@example.com' })
    });
    console.log('status', r.status, 'body:', await r.text());

    console.log('\nSmoke tests completed.');
  } catch (err) {
    console.error('Smoke test error:', err.message || err);
  }
}

run();
