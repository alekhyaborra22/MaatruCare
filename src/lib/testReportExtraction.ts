import { validateReportFile, uploadReport, fetchPatientReports } from '../services/reportStorageService';
import { 
  processReportWithAi, 
  fetchExtractionsForReport, 
  confirmExtractionField, 
  rejectExtractionField 
} from '../services/aiExtractionService';
import { getPregnancyRecord } from '../services/carePacketService';

export interface TestResult {
  testName: string;
  passed: boolean;
  details: string;
}

export interface ReportExtractionSuiteReport {
  suiteName: string;
  timestamp: string;
  allPassed: boolean;
  results: TestResult[];
}

export async function runReportExtractionTests(): Promise<ReportExtractionSuiteReport> {
  const results: TestResult[] = [];

  // Helper to create synthetic File-like object
  const createMockFile = (name: string, size: number, type: string): File => {
    const blob = new Blob(['sample-content'], { type });
    const file = new File([blob], name, { type });
    Object.defineProperty(file, 'size', { value: size });
    return file;
  };

  // Test 1: File Validation Security Guardrails
  try {
    const validPdf = createMockFile('lab_report.pdf', 500 * 1024, 'application/pdf');
    const oversizePdf = createMockFile('huge.pdf', 15 * 1024 * 1024, 'application/pdf');
    const badMime = createMockFile('malicious.js', 100 * 1024, 'application/javascript');
    const badExt = createMockFile('virus.exe', 100 * 1024, 'application/pdf');

    const validRes = validateReportFile(validPdf);
    const oversizeRes = validateReportFile(oversizePdf);
    const mimeRes = validateReportFile(badMime);
    const extRes = validateReportFile(badExt);

    const passed =
      validRes.valid === true &&
      oversizeRes.valid === false &&
      mimeRes.valid === false &&
      extRes.valid === false;

    results.push({
      testName: 'File Validation Security (MIME, Size Limit 10MB, Banned Extensions)',
      passed,
      details: passed
        ? 'Successfully accepted valid PDF and rejected oversized files, forbidden MIME types, and executable extensions.'
        : `Validation failure: valid=${validRes.valid}, oversize=${oversizeRes.valid}, mime=${mimeRes.valid}, ext=${extRes.valid}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'File Validation Security (MIME, Size Limit 10MB, Banned Extensions)',
      passed: false,
      details: `Exception during validation test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 2: Private Report Upload & Signed URL Isolation
  const patientA = `test-pat-a-${Date.now()}`;
  const patientB = `test-pat-b-${Date.now()}`;

  try {
    const testFileA = createMockFile('Ultrasound_Week_24.pdf', 320 * 1024, 'application/pdf');
    const { report: repA, error: errA } = await uploadReport(testFileA, patientA, 'ultrasound');

    const testFileB = createMockFile('Discharge_Summary.pdf', 150 * 1024, 'application/pdf');
    const { report: repB, error: errB } = await uploadReport(testFileB, patientB, 'discharge_summary');

    const reportsA = await fetchPatientReports(patientA);
    const reportsB = await fetchPatientReports(patientB);

    const hasAInA = reportsA.some((r) => r.id === repA?.id);
    const hasBInA = reportsA.some((r) => r.id === repB?.id);
    const hasBInB = reportsB.some((r) => r.id === repB?.id);
    const hasSignedUrl = Boolean(repA?.signed_url && repA.signed_url.length > 0);

    const passed = !errA && !errB && hasAInA && !hasBInA && hasBInB && hasSignedUrl;

    results.push({
      testName: 'Report Upload & Tenant Partitioning with Signed URL Generation',
      passed,
      details: passed
        ? `Uploaded reports isolated per patient. Patient A (${reportsA.length} reports) cannot see Patient B's reports. Signed URL verified.`
        : `Isolation failure: hasAInA=${hasAInA}, hasBInA=${hasBInA}, hasSignedUrl=${hasSignedUrl}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Report Upload & Tenant Partitioning with Signed URL Generation',
      passed: false,
      details: `Exception during upload test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 3: AI Extraction with Verifiable Citations & Confidence Scores
  let testReportForExtraction: any = null;
  try {
    const testFile = createMockFile('Antenatal_Lab_Panel.pdf', 280 * 1024, 'application/pdf');
    const { report } = await uploadReport(testFile, patientA, 'blood_lab');
    testReportForExtraction = report;

    // Run extraction in benchmark mode
    const extractionResult = await processReportWithAi(report!, true);
    const extractions = await fetchExtractionsForReport(report!.id, patientA);

    const hasFields = extractions.length >= 3;
    const allHaveCitations = extractions.every(
      (e) => e.source_reference && e.source_reference.includes('Page')
    );
    const allHaveConfidence = extractions.every(
      (e) => typeof e.confidence_score === 'number' && e.confidence_score >= 0.8 && e.confidence_score <= 1.0
    );

    const passed = extractionResult.success && hasFields && allHaveCitations && allHaveConfidence;

    results.push({
      testName: 'AI Extraction Clinical Citations & Confidence Guardrails',
      passed,
      details: passed
        ? `Extracted ${extractions.length} clinical fields. 100% of fields include explicit document page citations and confidence scores.`
        : `Extraction citation failure: success=${extractionResult.success}, count=${extractions.length}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'AI Extraction Clinical Citations & Confidence Guardrails',
      passed: false,
      details: `Exception during AI extraction test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 4: Patient Confirmation Synchronizes into Care Packet with Provenance
  try {
    if (!testReportForExtraction) {
      throw new Error('Preceding test failed to create report');
    }

    const extractions = await fetchExtractionsForReport(testReportForExtraction.id, patientA);
    const bloodGroupExt = extractions.find((e) => e.field_name === 'blood_group');

    if (!bloodGroupExt) {
      throw new Error('Blood group extraction missing from report');
    }

    // Confirm the blood group extraction
    const confirmSuccess = await confirmExtractionField(bloodGroupExt, patientA);

    // Verify pregnancy record in Care Packet
    const updatedRecord = await getPregnancyRecord(patientA);
    const hasBloodGroup = updatedRecord?.blood_group === 'O+';
    const hasProvenance = updatedRecord?.provenance_map?.blood_group === 'patient_confirmed';

    const passed = confirmSuccess && hasBloodGroup && hasProvenance;

    results.push({
      testName: 'Patient Confirmation Synchronizes to Care Packet with Confirmed Provenance',
      passed,
      details: passed
        ? `Blood group 'O+' successfully merged into Care Packet with 'patient_confirmed' provenance badge.`
        : `Care Packet sync failure: confirmSuccess=${confirmSuccess}, bloodGroup=${updatedRecord?.blood_group}, provenance=${updatedRecord?.provenance_map?.blood_group}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Patient Confirmation Synchronizes to Care Packet with Confirmed Provenance',
      passed: false,
      details: `Exception during patient confirmation test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 5: Patient Rejection Sovereignty (Preserves Existing Care Packet Unchanged)
  try {
    if (!testReportForExtraction) {
      throw new Error('Preceding test failed to create report');
    }

    const initialRecord = await getPregnancyRecord(patientA);
    const initialWeek = initialRecord?.pregnancy_week;

    const extractions = await fetchExtractionsForReport(testReportForExtraction.id, patientA);
    const eddExt = extractions.find((e) => e.field_name === 'estimated_due_date');

    if (!eddExt) {
      throw new Error('EDD extraction missing');
    }

    // Reject the extraction
    const rejectSuccess = await rejectExtractionField(eddExt.id, testReportForExtraction.id, patientA);

    // Verify extraction status is rejected
    const refreshedExtractions = await fetchExtractionsForReport(testReportForExtraction.id, patientA);
    const rejectedExt = refreshedExtractions.find((e) => e.id === eddExt.id);
    const isMarkedRejected = rejectedExt?.status === 'rejected';

    // Verify care packet was NOT overwritten with EDD
    const postRecord = await getPregnancyRecord(patientA);
    const weekUnchanged = postRecord?.pregnancy_week === initialWeek;

    const passed = rejectSuccess && isMarkedRejected && weekUnchanged;

    results.push({
      testName: 'Patient Rejection Sovereignty (Zero Unconfirmed Overwrites)',
      passed,
      details: passed
        ? `Extraction successfully marked 'rejected'. Care Packet untouched and patient data sovereignty preserved.`
        : `Rejection sovereignty failure: rejectSuccess=${rejectSuccess}, status=${rejectedExt?.status}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Patient Rejection Sovereignty (Zero Unconfirmed Overwrites)',
      passed: false,
      details: `Exception during rejection test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  const allPassed = results.every((r) => r.passed);
  return {
    suiteName: 'Phase 4: Medical Report Storage & AI Extraction Test Suite',
    timestamp: new Date().toISOString(),
    allPassed,
    results,
  };
}
