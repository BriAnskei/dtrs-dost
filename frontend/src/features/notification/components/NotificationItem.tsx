import { Check } from "lucide-react";
import {
  AUDIENCE_LABEL,
  CATEGORY_LABEL,
  getNotificationMeta,
  TONE_STYLES,
} from "../constants";
import type { NotificationResponse } from "../types/notification.type";
import {
  formatFullDate,
  formatRelativeTime,
  humanizeStatus,
  readNumber,
  readString,
} from "../utils/notification-format";

interface NotificationItemProps {
  notification: NotificationResponse;
  onOpen: (notification: NotificationResponse) => void;
  onMarkRead: (id: string) => void;
}

export default function NotificationItem({
  notification,
  onOpen,
  onMarkRead,
}: NotificationItemProps) {
  const meta = getNotificationMeta(notification.type);
  const tone = TONE_STYLES[meta.tone];
  const Icon = meta.icon;
  const unread = !notification.isRead;

  const documentCode = readString(notification.metadata, "documentCode");
  const subject = readString(notification.metadata, "subject");
  const previousStatus = readString(notification.metadata, "previousStatus");
  const newStatus = readString(notification.metadata, "newStatus");
  const divisionName = readString(notification.metadata, "divisionName");
  const assignmentCount = readNumber(notification.metadata, "assignmentCount");

  const hasDetails =
    documentCode || subject || (previousStatus && newStatus) || assignmentCount;

  return (
    <li
      className={`group relative flex items-stretch rounded-xl border transition-colors hover:border-secondary/30 dark:hover:border-secondary/40 ${
        unread
          ? "border-gray-200 bg-secondary/[0.04] dark:border-white/[0.08] dark:bg-secondary/[0.08]"
          : "border-gray-100 bg-white dark:border-white/[0.05] dark:bg-white/[0.02]"
      }`}
    >
      {unread && (
        <span
          aria-hidden="true"
          className={`absolute inset-y-3 left-0 w-1 rounded-r-full ${tone.bar}`}
        />
      )}

      <button
        type="button"
        onClick={() => onOpen(notification)}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-xl py-3.5 pl-4 pr-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/50"
      >
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone.icon}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        <span className="block min-w-0 flex-1">
          <span className="flex items-start justify-between gap-3">
            <span
              className={`text-theme-sm leading-5 ${
                unread
                  ? "font-semibold text-gray-900 dark:text-white"
                  : "font-medium text-gray-700 dark:text-gray-300"
              }`}
            >
              {notification.title}
              {/* Read state is conveyed by text as well as colour/weight. */}
              {unread && <span className="sr-only"> (unread)</span>}
            </span>
            <time
              dateTime={notification.createdAt}
              title={formatFullDate(notification.createdAt)}
              className="shrink-0 text-theme-xs text-gray-400 dark:text-gray-500"
            >
              {formatRelativeTime(notification.createdAt)}
            </time>
          </span>

          <span className="mt-0.5 line-clamp-2 block text-theme-sm text-gray-500 dark:text-gray-400">
            {notification.message}
          </span>

          {hasDetails && (
            <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
              {documentCode && (
                <span className="rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono text-theme-xs text-gray-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-gray-300">
                  {documentCode}
                </span>
              )}

              {previousStatus && newStatus && (
                <span className="inline-flex items-center gap-1 text-theme-xs">
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-500 dark:bg-white/[0.06] dark:text-gray-400">
                    {humanizeStatus(previousStatus)}
                  </span>
                  <span aria-label="changed to" className="text-gray-400">
                    →
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-medium ${TONE_STYLES.info.chip}`}
                  >
                    {humanizeStatus(newStatus)}
                  </span>
                </span>
              )}

              {assignmentCount !== null && assignmentCount > 1 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-theme-xs font-medium ${tone.chip}`}
                >
                  {assignmentCount} assignments
                </span>
              )}

              {subject && (
                <span className="max-w-full truncate text-theme-xs text-gray-500 dark:text-gray-400 sm:max-w-[22rem]">
                  {subject}
                </span>
              )}
            </span>
          )}

          <span className="mt-2 block text-theme-xs text-gray-400 dark:text-gray-500">
            {CATEGORY_LABEL[meta.category]}
            <span aria-hidden="true"> · </span>
            {AUDIENCE_LABEL[notification.audience]}
            {divisionName && (
              <>
                <span aria-hidden="true"> · </span>
                {divisionName}
              </>
            )}
          </span>
        </span>
      </button>

      {unread && (
        <div className="flex items-center pr-3">
          <button
            type="button"
            onClick={() => onMarkRead(notification.id)}
            aria-label={`Mark "${notification.title}" as read`}
            title="Mark as read"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-secondary focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/50 dark:hover:bg-white/5 md:opacity-0 md:group-hover:opacity-100"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </li>
  );
}
