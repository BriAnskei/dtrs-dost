import { useMemo } from "react";
import PageMeta from "../../../../components/common/PageMeta";
import DashboardTabs, { type TabItem } from "../../division/components/DivisionTabs";
import AdminAssignmentFeed from "../../shared/components/assignments-tab/SuperAdminAssignmentFeed";
import DivisionWorkload from "../../shared/components/division-workload/DivisionWorkload";
import {
  DEFAULT_SUPER_ADMIN_TAB,
  SUPER_ADMIN_TABS,
  type SuperAdminTab,
} from "../../shared/constants";
import { useDashboardTab } from "../../shared/hooks/use-dashboard-tab";
import SystemDocumentOverview from "./SuperAdminDocumentOverview";
import SuperAdminUserStats from "./SuperAdminUserStats";

const ID_PREFIX = "sa-tab";

const tabs: TabItem<SuperAdminTab>[] = [
  { id: "overview", label: "Overview" },
  { id: "divisions", label: "Division Workload" },
  { id: "assignments", label: "Assignment Activity" },
];

function getGreeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function SuperAdminDashboard() {
  // Active tab lives in the URL (?tab=assignments) so a refresh keeps it.
  const [activeTab, setActiveTab] = useDashboardTab<SuperAdminTab>(
    SUPER_ADMIN_TABS,
    DEFAULT_SUPER_ADMIN_TAB,
  );
  const greeting = useMemo(() => getGreeting(new Date().getHours()), []);

  return (
    <>
      <PageMeta
        title="Super Admin Dashboard | Document Tracking System"
        description="Full system visibility — user statistics, document overview, division workload, and assignment activity across all offices."
      />

      <DashboardTabs
        idPrefix={ID_PREFIX}
        tabs={tabs}
        active={activeTab}
        onChange={setActiveTab}
        className="mb-2 md:mb-3"
        leading={
          <div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              {greeting}
            </h2>
            <p className="text-theme-sm text-gray-500 dark:text-gray-400">
              Here's what's happening across the system today.
            </p>
          </div>
        }
      />

      <div
        role="tabpanel"
        id={`${ID_PREFIX}-panel-${activeTab}`}
        aria-labelledby={`${ID_PREFIX}-${activeTab}`}
        className="grid grid-cols-12 gap-2 md:gap-3"
      >
        {activeTab === "overview" && (
          <>
            <div className="col-span-12">
              <SuperAdminUserStats />
            </div>
            <div className="col-span-12">
              <SystemDocumentOverview />
            </div>
          </>
        )}

        {activeTab === "divisions" && (
          <div className="col-span-12">
            <DivisionWorkload />
          </div>
        )}

        {activeTab === "assignments" && (
          <div className="col-span-12">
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
          </div>
        )}
      </div>
    </>
  );
}
