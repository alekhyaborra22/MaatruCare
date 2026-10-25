import { runCarePacketIsolationTests } from './lib/testCarePacketIsolation';
import { runReportExtractionTests } from './lib/testReportExtraction';
import { runEmergencyHandoverTests } from './lib/testEmergencyHandover';
import { runReferralEngineTests } from './lib/testReferralEngine';
import { runSlaEscalationTests } from './lib/testSlaEscalation';
import { runPhase8Tests } from './lib/testPhase8Workflows';
import { runEndToEndJourneyTests } from './lib/testEndToEndJourney';
import { runSecurityAndIntegrityTests } from './lib/testSecurityAndIntegrity';
import { runOneTapEmergencyTests } from './lib/testOneTapEmergency';

async function main() {
  console.log('================================================================');
  console.log('   MAATRUCARE MASTER TEST HARNESS: ALL SUITES (1 - 9)            ');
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

  console.log('--- SUITE 7: PHASE 9 END-TO-END SYNTHETIC PATIENT JOURNEY (16 STEPS) ---');
  const e2eReport = await runEndToEndJourneyTests();
  for (const res of e2eReport.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`Phase 9 E2E Result: ${e2eReport.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  console.log('--- SUITE 8: PHASE 9 SECURITY ATTACK VECTORS & DATA INTEGRITY ---');
  const secReport = await runSecurityAndIntegrityTests();
  for (const res of secReport.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`Phase 9 Security/Integrity Result: ${secReport.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  console.log('--- SUITE 9: ONE-TAP AUTOMATIC EMERGENCY RESPONSE & COORDINATION ---');
  const oneTapReport = await runOneTapEmergencyTests();
  for (const res of oneTapReport.results) {
    const status = res.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${res.testName}\n       -> ${res.details}`);
  }
  console.log(`One-Tap Emergency Result: ${oneTapReport.allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}\n`);

  const totalTests =
    phase3Report.results.length +
    phase4Report.results.length +
    phase5Report.results.length +
    phase6Report.results.length +
    phase7Report.results.length +
    phase8Report.results.length +
    e2eReport.results.length +
    secReport.results.length +
    oneTapReport.results.length;

  const passedTests =
    phase3Report.results.filter((r) => r.passed).length +
    phase4Report.results.filter((r) => r.passed).length +
    phase5Report.results.filter((r) => r.passed).length +
    phase6Report.results.filter((r) => r.passed).length +
    phase7Report.results.filter((r) => r.passed).length +
    phase8Report.results.filter((r) => r.passed).length +
    e2eReport.results.filter((r) => r.passed).length +
    secReport.results.filter((r) => r.passed).length +
    oneTapReport.results.filter((r) => r.passed).length;

  const allPassed =
    phase3Report.allPassed &&
    phase4Report.allPassed &&
    phase5Report.allPassed &&
    phase6Report.allPassed &&
    phase7Report.allPassed &&
    phase8Report.allPassed &&
    e2eReport.allPassed &&
    secReport.allPassed &&
    oneTapReport.allPassed;

  console.log('================================================================');
  console.log(
    `OVERALL RUNNER RESULT: ${
      allPassed ? `ALL 9 SUITES PASSED (${passedTests}/${totalTests} TESTS)` : 'TESTS FAILED'
    }`
  );
  console.log('================================================================');

  if (!allPassed) {
    process.exit(1);
  }
}

main();
