import { runCarePacketIsolationTests } from './lib/testCarePacketIsolation';
import { runReportExtractionTests } from './lib/testReportExtraction';

async function main() {
  console.log('================================================================');
  console.log('       MAATRUCARE TEST HARNESS: PHASES 3 & 4 SUITES             ');
  console.log('================================================================\n');

  console.log('--- SUITE 1: PHASE 3 CROSS-PATIENT CARE PACKET ISOLATION ---');
  const phase3Report = await runCarePacketIsolationTests();
  for (const res of phase3Report.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`Phase 3 Result: ${phase3Report.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  console.log('--- SUITE 2: PHASE 4 PRIVATE REPORT STORAGE & AI EXTRACTION ---');
  const phase4Report = await runReportExtractionTests();
  for (const res of phase4Report.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`Phase 4 Result: ${phase4Report.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  const allPassed = phase3Report.allPassed && phase4Report.allPassed;
  console.log('================================================================');
  console.log(`OVERALL RUNNER RESULT: ${allPassed ? 'ALL SUITES PASSED (10/10 TESTS)' : 'TESTS FAILED'}`);
  console.log('================================================================');

  if (!allPassed) {
    process.exit(1);
  }
}

main();
