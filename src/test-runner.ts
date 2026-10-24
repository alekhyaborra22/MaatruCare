import { runCarePacketIsolationTests } from './lib/testCarePacketIsolation';
import { runReportExtractionTests } from './lib/testReportExtraction';
import { runEmergencyHandoverTests } from './lib/testEmergencyHandover';
import { runReferralEngineTests } from './lib/testReferralEngine';
import { runSlaEscalationTests } from './lib/testSlaEscalation';
import { runPhase8Tests } from './lib/testPhase8Workflows';

async function main() {
  console.log('================================================================');
  console.log('    MAATRUCARE TEST HARNESS: PHASES 3, 4, 5, 6, 7 & 8 SUITES   ');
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

  console.log('--- SUITE 3: PHASE 5 EMERGENCY HANDOVER & AUDIT TRAIL ---');
  const phase5Report = await runEmergencyHandoverTests();
  for (const res of phase5Report.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`Phase 5 Result: ${phase5Report.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  console.log('--- SUITE 4: PHASE 6 CLOSED-LOOP REFERRAL ENGINE & STATE MACHINE ---');
  const phase6Report = await runReferralEngineTests();
  for (const res of phase6Report.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`Phase 6 Result: ${phase6Report.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  console.log('--- SUITE 5: PHASE 7 SLA CLOCKS, STALLED REFERRALS & ESCALATION ---');
  const phase7Report = await runSlaEscalationTests();
  for (const res of phase7Report.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`Phase 7 Result: ${phase7Report.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  console.log('--- SUITE 6: PHASE 8 ASHA WORKSPACE, TRUSTED CONTACTS & AUDIT ---');
  const phase8Report = await runPhase8Tests();
  for (const res of phase8Report.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`Phase 8 Result: ${phase8Report.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  const allPassed =
    phase3Report.allPassed &&
    phase4Report.allPassed &&
    phase5Report.allPassed &&
    phase6Report.allPassed &&
    phase7Report.allPassed &&
    phase8Report.allPassed;

  console.log('================================================================');
  console.log(
    `OVERALL RUNNER RESULT: ${
      allPassed ? 'ALL 6 SUITES PASSED (30/30 TESTS)' : 'TESTS FAILED'
    }`
  );
  console.log('================================================================');

  if (!allPassed) {
    process.exit(1);
  }
}

main();
