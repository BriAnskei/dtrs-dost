import { useMemo } from "react";
import PageMeta from "../../../../components/common/PageMeta";
import { useUser } from "../../../../context/currentUser/use-user";
import { formatDisplayName } from "../../../../utils/formant-display-name";
import AdminAssignmentFeed from "../../shared/components/assignments-tab/SuperAdminAssignmentFeed";
import DivisionWorkload from "../../shared/components/division-workload/DivisionWorkload";
import { useDashboardTab } from "../../shared/hooks/use-dashboard-tab";
import AdminOverview from "./AdminOverview";
import DashboardTabs, { type TabItem } from "./DashboardTabs";

// Module-level constants so the hook gets a referentially stable array.
const ADMIN_TABS = ["overview", "assignments", "division-workload"] as const;
type DashboardTab = (typeof ADMIN_TABS)[number];
const DEFAULT_ADMIN_TAB: DashboardTab = "overview";

const ID_PREFIX = "admin";

function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

// Short description under the greeting — changes with the active tab
const TAB_DESCRIPTIONS: Record<DashboardTab, string> = {
  overview:
    "Here's a summary of incoming and outgoing documents, their statuses and the validation queue.",
  assignments:
    "Every assignment created across incoming documents, with its latest action.",
  "division-workload": "Documents routed and assignment progress for each division.",
};

const tabs: TabItem<DashboardTab>[] = [
  { id: "overview", label: "Overview" },
  { id: "division-workload", label: "Division Workload" },
  { id: "assignments", label: "Assignment Activity" },
];

export default function AdminDashboard() {
  const { currentUser } = useUser();

  // Active tab lives in the URL (?tab=assignments) so a refresh keeps it.
  const [activeTab, setActiveTab] = useDashboardTab<DashboardTab>(
    ADMIN_TABS,
    DEFAULT_ADMIN_TAB,
  );

  const greeting = useMemo(() => getGreeting(), []);

  return (
    <>
      <PageMeta
        title="Admin Dashboard | Document Tracking System"
        description="Monitor system-wide document flow, validation queue, and division workload across the Provincial Engineer's Office."
      />

      {/* Fills the parent route container's height. Only the tab panel scrolls,
          so the tab bar stays pinned. */}
      <div className="flex h-full flex-col overflow-hidden">
        <DashboardTabs
          idPrefix={ID_PREFIX}
          tabs={tabs}
          active={activeTab}
          onChange={setActiveTab}
          className="mb-2 flex-shrink-0 md:mb-3"
          leading={
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                {greeting}
                {currentUser ? `, ${formatDisplayName(currentUser.full_name)}` : ""}
              </h2>
              <p className="text-theme-sm text-gray-500 dark:text-gray-400">
                {TAB_DESCRIPTIONS[activeTab]}
              </p>
            </div>
          }
        />

        <div
          role="tabpanel"
          id={`${ID_PREFIX}-panel-${activeTab}`}
          aria-labelledby={`${ID_PREFIX}-${activeTab}`}
          className="min-h-0 flex-1 overflow-y-auto custom-scrollbar"
        >
          {activeTab === "overview" && <AdminOverview />}

          {activeTab === "assignments" && (
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
              <div className="mb-5">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  Assignment Activity
                </h3>
                <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                  Every assignment created across all incoming documents, to the main
                  office or a division.
                </p>
              </div>
              <AdminAssignmentFeed />
            </div>
          )}

          {/* DivisionWorkload brings its own summary cards and panel, so no wrapper here. */}
          {activeTab === "division-workload" && <DivisionWorkload />}
        </div>
      </div>
    </>
  );
}
