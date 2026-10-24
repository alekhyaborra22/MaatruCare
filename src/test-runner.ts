import { runCarePacketIsolationTests } from './lib/testCarePacketIsolation';

async function main() {
  console.log('--- STARTING PHASE 3 CROSS-PATIENT ISOLATION TEST SUITE ---');
  const report = await runCarePacketIsolationTests();

  for (const res of report.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}: ${res.details}`);
  }

  console.log(`--- SUITE RESULT: ${report.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'} ---`);
  if (!report.allPassed) {
    process.exit(1);
  }
}

main();
