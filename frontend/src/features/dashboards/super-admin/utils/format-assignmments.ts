import type { SuperAdminDashboardAssignment } from "../../shared/types/incoming-assignment-dashbaord.type";
import { OFFICE_TYPE_LABEL } from "../../shared/constants";

/** "Roads Division" for division assignments, otherwise "Main Office". */
export function getOfficeLabel(assignment: SuperAdminDashboardAssignment): string {
  return assignment.division?.division_name ?? OFFICE_TYPE_LABEL[assignment.office_type];
}

/**
 * The incoming document's tracking code ("IN-2026-000005") lives on its file.
 * Falls back to the numeric sequence only if the file is somehow missing.
 */
export function getTrackingCode(assignment: SuperAdminDashboardAssignment): string {
  const { document_file, tracking_sequence } = assignment.incoming_document;
  return document_file?.code ?? `#${tracking_sequence}`;
}

/** "super_admin" -> "Super Admin", "admin" -> "Admin". */
export function formatRole(role: string): string {
  return role
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}
