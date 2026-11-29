// components/super_admin/SuperAdminUserStats.tsx

import { ActiveUsers, DeactivatedUsers, TotalDivision, TotalUsers } from "../../icons";

interface MetricCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  iconBg: string;
}

function MetricCard({ label, value, icon, iconBg }: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-[#fee8d6] bg-[#fffaf5] p-3.5 dark:border-gray-800 dark:bg-white/[0.03] md:p-4">
      <div className="flex items-center gap-3">
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-xl ${iconBg}`}
        >
          {icon}
        </div>
        <div className="flex-1">
          <span className="text-sm text-[#4b5563] dark:text-gray-400">{label}</span>
          <h4 className="mt-0.5 font-bold text-[#1f2937] text-title-sm dark:text-white/90">
            {value.toLocaleString()}
          </h4>
        </div>
      </div>
    </div>
  );
}

export default function SuperAdminUserStats() {
  const cards: MetricCardProps[] = [
    {
      label: "Total Users",
      value: 50,
      icon: <TotalUsers className="size-5" />,
      iconBg: "bg-[#e0e7ff]",
    },
    {
      label: "Active Users",
      value: 45,
      icon: <ActiveUsers className="size-5" />,
      iconBg: "bg-[#d1fae5]",
    },
    {
      label: "Deactivated Users",
      value: 5,
      icon: <DeactivatedUsers className="size-5" />,
      iconBg: "bg-[#fee2e2]",
    },
    {
      label: "Total Divisions",
      value: 5,
      icon: <TotalDivision className="size-5" />,
      iconBg: "bg-[#e0f2fe]",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4 md:gap-3">
      {cards.map((c) => (
        <MetricCard key={c.label} {...c} />
      ))}
    </div>
  );
}
