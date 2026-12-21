import { useMemo } from "react";
import PageMeta from "../../../../components/common/PageMeta";
import { useUser } from "../../../../context/currentUser/use-user";
import { formatDisplayName } from "../../../../utils/formant-display-name";
import ReceiverOverview from "./RecieverOverciew";

function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

export default function ReceiverDashboard() {
  const { currentUser } = useUser();
  const greeting = useMemo(() => getGreeting(), []);

  return (
    <>
      <PageMeta
        title="My Dashboard | Document Tracking System"
        description="Track the status of your uploaded documents and your upload activity."
      />

      <div className="flex h-full flex-col overflow-hidden">
        <div className="mb-2 flex-shrink-0 border-b border-gray-200 py-2 dark:border-gray-800 sm:py-3 md:mb-3">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {greeting}
            {currentUser ? `, ${formatDisplayName(currentUser.full_name)}` : ""}
          </h2>
          <p className="text-theme-sm text-gray-500 dark:text-gray-400">
            Here's where your uploads stand and how many you've sent in.
          </p>
        </div>

        <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
          <ReceiverOverview />
        </div>
      </div>
    </>
  );
}
