import { useMemo } from "react";
import PageMeta from "../../../../components/common/PageMeta";
import { useUser } from "../../../../context/currentUser/use-user";
import { formatDisplayName } from "../../../../utils/formant-display-name";
import { useDashboardTab } from "../../shared/hooks/use-dashboard-tab";
import DivisionOverview from "./DivisionOverview";
import DashboardTabs, { type TabItem } from "./DivisionTabs";

const DIVISION_TABS = ["overview", "assignments"] as const;
type DashboardTab = (typeof DIVISION_TABS)[number];
const DEFAULT_TAB: DashboardTab = "overview";
const ID_PREFIX = "division";

const TAB_DESCRIPTIONS: Record<DashboardTab, string> = {
  overview: "Here's a summary of your division's documents and assignments.",
  assignments: "Activity on the assignments routed to your division.",
};

const tabs: TabItem<DashboardTab>[] = [
  { id: "overview", label: "Overview" },
  { id: "assignments", label: "Assignment Activity" },
];

function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

export default function DivisionDashboard() {
  const { currentUser } = useUser();
  const [activeTab, setActiveTab] = useDashboardTab<DashboardTab>(
    DIVISION_TABS,
    DEFAULT_TAB,
  );
  const greeting = useMemo(() => getGreeting(), []);

  return (
    <>
      <PageMeta
        title="Division Dashboard | Document Tracking System"
        description="Division overview of routed documents and assignments."
      />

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
          {activeTab === "overview" && <DivisionOverview />}

          {activeTab === "assignments" && (
            // TODO: implement Assignment Activity (feed of every assignment
            // routed to this division, with its latest action).
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                Assignment Activity
              </h3>
              <p className="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">
                Coming soon.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
