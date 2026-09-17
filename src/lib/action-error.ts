import { unstable_rethrow } from "next/navigation";
import { th } from "@/lib/i18n/th";

export function rethrowRedirect(error: unknown): void {
  unstable_rethrow(error);
}

export function actionErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return th.errors.generic;
  }
  switch (error.message) {
    case "NOT_FOUND":
      return th.errors.notFound;
    case "ROOM_NOT_DELETABLE":
      return th.errors.roomNotDeletable;
    case "ROOM_NOT_VACANT":
      return th.errors.roomNotVacant;
    case "TENANT_HAS_ACTIVE_LEASE":
      return th.errors.tenantHasActiveLease;
    case "INVALID_DATES":
      return th.errors.invalidDates;
    case "LEASE_NOT_ACTIVE":
      return th.errors.leaseNotActive;
    case "PAYMENT_LOCKED":
      return th.errors.paymentLocked;
    case "PAYMENT_PERIOD_EXISTS":
      return th.errors.paymentPeriodExists;
    case "MAINTENANCE_NOT_DELETABLE":
      return th.errors.maintenanceNotDeletable;
    case "FORBIDDEN_DORM":
      return th.errors.forbiddenDorm;
    case "FORBIDDEN_ROLE":
      return th.errors.forbiddenRole;
    case "MEMBER_NOT_FOUND":
      return th.errors.memberNotFound;
    case "MEMBER_EXISTS":
      return th.errors.memberExists;
    case "LAST_OWNER":
      return th.errors.lastOwner;
    case "INVITATION_INVALID":
      return th.errors.invitationInvalid;
    case "INVITATION_EMAIL_MISMATCH":
      return th.errors.invitationEmailMismatch;
    case "INVITATION_ACCOUNT_REQUIRED":
      return th.errors.invitationAccountRequired;
    case "SIGN_IN_REQUIRED":
      return th.errors.signInRequired;
    case "FORBIDDEN_FILE":
      return th.errors.forbiddenFile;
    case "PORTAL_TOKEN_INVALID":
      return th.errors.portalTokenInvalid;
    case "PORTAL_ACCOUNT_EXISTS":
      return th.errors.portalAccountExists;
    case "PORTAL_ACCOUNT_MISSING":
      return th.errors.portalAccountMissing;
    case "BAD_PASSWORD":
      return th.errors.badPassword;
    case "P2002":
      return th.errors.duplicateRoom;
    default:
      if (error.message.includes("Unique constraint")) {
        return th.errors.duplicateRoom;
      }
      return th.errors.generic;
  }
}
