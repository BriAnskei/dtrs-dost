import {
  BadgeCheck,
  Bell,
  CheckCircle2,
  ClipboardList,
  FileInput,
  FileOutput,
  type LucideIcon,
  RefreshCw,
  Route,
  ShieldCheck,
  Undo2,
  XCircle,
} from "lucide-react";
import { NotificationAudience, NotificationType } from "./enums/notification.enums";

export type NotificationTone = "info" | "success" | "warning" | "danger" | "neutral";

export type NotificationCategory =
  | "documents"
  | "assignments"
  | "routing"
  | "queue"
  | "account";

export interface NotificationMeta {
  label: string;
  category: NotificationCategory;
  /** info = new item · success = completed · warning = needs attention · danger = rejected */
  tone: NotificationTone;
  icon: LucideIcon;
  /** Which audiences the backend emits this type to (drives the type filter per role). */
  audiences: NotificationAudience[];
}

const ADMIN = [NotificationAudience.ADMIN_AND_SUPER_ADMIN];
const DIVISION = [NotificationAudience.DIVISION];
const USER = [NotificationAudience.USER];

export const NOTIFICATION_META: Record<NotificationType, NotificationMeta> = {
  [NotificationType.INCOMING_CREATED]: {
    label: "Incoming document received",
    category: "documents",
    tone: "info",
    icon: FileInput,
    audiences: ADMIN,
  },
  [NotificationType.INCOMING_CREATED_FROM_QUEUE]: {
    label: "Incoming document from queue",
    category: "documents",
    tone: "info",
    icon: FileInput,
    audiences: ADMIN,
  },
  [NotificationType.OUTGOING_CREATED]: {
    label: "Outgoing document created",
    category: "documents",
    tone: "info",
    icon: FileOutput,
    audiences: ADMIN,
  },
  [NotificationType.INCOMING_STATUS_CHANGED]: {
    label: "Incoming status changed",
    category: "documents",
    tone: "neutral",
    icon: RefreshCw,
    audiences: ADMIN,
  },
  [NotificationType.OUTGOING_STATUS_CHANGED]: {
    label: "Outgoing status changed",
    category: "documents",
    tone: "neutral",
    icon: RefreshCw,
    audiences: ADMIN,
  },
  [NotificationType.MAIN_OFFICE_ASSIGNMENT_CREATED]: {
    label: "Main office assignment",
    category: "assignments",
    tone: "warning",
    icon: ClipboardList,
    audiences: ADMIN,
  },
  [NotificationType.MAIN_OFFICE_ASSIGNMENT_ACTION_SUBMITTED]: {
    label: "Main office action submitted",
    category: "assignments",
    tone: "success",
    icon: CheckCircle2,
    audiences: ADMIN,
  },
  [NotificationType.DIVISION_ASSIGNMENT_ACTION_SUBMITTED]: {
    label: "Division action submitted",
    category: "assignments",
    tone: "success",
    icon: CheckCircle2,
    audiences: [...ADMIN, ...DIVISION],
  },
  [NotificationType.DIVISION_ASSIGNMENT_CREATED]: {
    label: "New division assignment",
    category: "assignments",
    tone: "warning",
    icon: ClipboardList,
    audiences: DIVISION,
  },
  [NotificationType.DOCUMENT_ROUTED]: {
    label: "Document routed",
    category: "routing",
    tone: "info",
    icon: Route,
    audiences: DIVISION,
  },
  [NotificationType.DOCUMENT_UNROUTED]: {
    label: "Document unrouted",
    category: "routing",
    tone: "warning",
    icon: Undo2,
    audiences: DIVISION,
  },
  [NotificationType.DIVISION_DOCUMENT_STATUS_CHANGED]: {
    label: "Routed document status changed",
    category: "routing",
    tone: "neutral",
    icon: RefreshCw,
    audiences: DIVISION,
  },
  [NotificationType.QUEUE_DOCUMENT_APPROVED]: {
    label: "Queue document approved",
    category: "queue",
    tone: "success",
    icon: BadgeCheck,
    audiences: USER,
  },
  [NotificationType.QUEUE_DOCUMENT_INVALIDATED]: {
    label: "Queue document invalidated",
    category: "queue",
    tone: "danger",
    icon: XCircle,
    audiences: USER,
  },
  [NotificationType.USER_ACCESS_CONTROL_CHANGED]: {
    label: "Access permissions updated",
    category: "account",
    tone: "warning",
    icon: ShieldCheck,
    audiences: USER,
  },
};

/** Used if the backend ever sends a type this client doesn't know yet. */
export const FALLBACK_META: NotificationMeta = {
  label: "Notification",
  category: "documents",
  tone: "neutral",
  icon: Bell,
  audiences: [],
};

export function getNotificationMeta(type: NotificationType): NotificationMeta {
  return NOTIFICATION_META[type] ?? FALLBACK_META;
}

export const CATEGORY_ORDER: NotificationCategory[] = [
  "documents",
  "assignments",
  "routing",
  "queue",
  "account",
];

export const CATEGORY_LABEL: Record<NotificationCategory, string> = {
  documents: "Documents",
  assignments: "Assignments",
  routing: "Routing",
  queue: "Queue",
  account: "Account",
};

export const AUDIENCE_LABEL: Record<NotificationAudience, string> = {
  [NotificationAudience.USER]: "Personal",
  [NotificationAudience.DIVISION]: "Your division",
  [NotificationAudience.ADMIN_AND_SUPER_ADMIN]: "All admins",
};

/**
 * One quiet unread signal: a left accent bar in the tone colour, plus bold title.
 * Neutral uses the brand blue so the unread bar is always visible.
 */
export const TONE_STYLES: Record<
  NotificationTone,
  { icon: string; bar: string; chip: string }
> = {
  info: {
    icon: "bg-secondary/10 text-secondary dark:bg-secondary/20 dark:text-blue-300",
    bar: "bg-secondary",
    chip: "bg-secondary/10 text-secondary dark:bg-secondary/20 dark:text-blue-300",
  },
  success: {
    icon: "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-400",
    bar: "bg-success-500",
    chip: "bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400",
  },
  warning: {
    icon: "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-400",
    bar: "bg-warning-500",
    chip: "bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400",
  },
  danger: {
    icon: "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400",
    bar: "bg-error-500",
    chip: "bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-400",
  },
  neutral: {
    icon: "bg-gray-100 text-gray-600 dark:bg-white/[0.06] dark:text-gray-300",
    bar: "bg-secondary",
    chip: "bg-gray-100 text-gray-700 dark:bg-white/[0.06] dark:text-gray-300",
  },
};

/**
 * Role ids follow the order in `RoleName`:
 * 1 super_admin · 2 admin · 3 receiver_officer · 4 division
 */
export function visibleAudiencesForRole(
  roleId: number | undefined,
): NotificationAudience[] {
  const audiences: NotificationAudience[] = [NotificationAudience.USER];
  if (roleId === 1 || roleId === 2) {
    audiences.push(NotificationAudience.ADMIN_AND_SUPER_ADMIN);
  }
  if (roleId === 4) {
    audiences.push(NotificationAudience.DIVISION);
  }
  return audiences;
}

export interface TypeOptionGroup {
  category: NotificationCategory;
  label: string;
  options: { value: NotificationType; label: string }[];
}

/** Type filter options, limited to what this role can actually receive. */
export function getTypeOptionGroups(roleId: number | undefined): TypeOptionGroup[] {
  const visible = visibleAudiencesForRole(roleId);
  const byCategory = new Map<NotificationCategory, TypeOptionGroup["options"]>();

  (Object.entries(NOTIFICATION_META) as [NotificationType, NotificationMeta][]).forEach(
    ([type, meta]) => {
      if (!meta.audiences.some((audience) => visible.includes(audience))) return;
      const list = byCategory.get(meta.category) ?? [];
      list.push({ value: type, label: meta.label });
      byCategory.set(meta.category, list);
    },
  );

  return CATEGORY_ORDER.filter((category) => byCategory.has(category)).map(
    (category) => ({
      category,
      label: CATEGORY_LABEL[category],
      options: byCategory.get(category)!,
    }),
  );
}

export function getScopeDescription(roleId: number | undefined): {
  headline: string;
  body: string;
} {
  if (roleId === 1 || roleId === 2) {
    return {
      headline: "Office-wide document activity.",
      body: "You see broadcasts sent to all admins, plus anything addressed to you personally. Marking a broadcast as read only affects your own inbox.",
    };
  }
  if (roleId === 4) {
    return {
      headline: "Updates for your division.",
      body: "Division notices are shared with everyone in your division, plus anything addressed to you personally. Marking one as read only affects you.",
    };
  }
  return {
    headline: "Updates about your submissions.",
    body: "You'll see decisions on your queue documents and changes to your account here.",
  };
}
