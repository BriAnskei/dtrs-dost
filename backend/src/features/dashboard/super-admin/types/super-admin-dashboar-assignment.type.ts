import { AssignmentSort } from "../enums/assignment-sort.enum";

export interface SuperAdminDashboardAssignmentCursor {
  id: string;
  sort: AssignmentSort;
  sortValue: string;
}
