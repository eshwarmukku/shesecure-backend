const autocannon = require('autocannon');

function startLoadTest() {
  const instance = autocannon({
    url: process.env.TEST_URL || 'http://localhost:8000/health',
    connections: 100, // 100 virtual users
    pipelining: 1,
    duration: 60 // run for 60 seconds (1 minute)
  }, (err, result) => {
    if (err) {
      console.error('Error running load test:', err);
      return;
    }
    console.log('Load test completed successfully.');
  });

  // Track progress and print results
  autocannon.track(instance, { renderProgressBar: true });
}

if (require.main === module) {
  startLoadTest();
}
