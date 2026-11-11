export type VerificationStatus = "awaiting_verification" | "verified" | "needs_correction" | "unpublished";

/** A featured author / agent / publisher record is shown publicly only when verified AND published. */
export function isPubliclyVisible(r: { verification_status: VerificationStatus; is_published: boolean }) {
  return r.verification_status === "verified" && r.is_published === true;
}

export const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  awaiting_verification: "Awaiting Verification",
  verified: "Verified",
  needs_correction: "Needs Correction",
  unpublished: "Unpublished",
};

export type ResultStatus = "meets_requirement" | "needs_improvement" | "missing" | "not_yet_reviewed";
export const RESULT_LABELS: Record<ResultStatus, string> = {
  meets_requirement: "Meets Requirement",
  needs_improvement: "Needs Improvement",
  missing: "Missing",
  not_yet_reviewed: "Not Yet Reviewed",
};
