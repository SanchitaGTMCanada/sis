
"use client";

import {
  Users,
  Award,
  TrendingUp,
  Clock,
} from "lucide-react";

export default function AcademicStats({ records = [] }) {
  const totalRecords = records.length;

  const publishedRecords = records.filter(
    (record) => record.status === "Published"
  );

  const pendingRecords = records.filter(
    (record) => record.status === "Pending"
  );

  const averageGPA =
    publishedRecords.length > 0
      ? (
          publishedRecords.reduce(
            (total, record) => total + Number(record.gpa || 0),
            0
          ) / publishedRecords.length
        ).toFixed(2)
      : "0.00";

  const passedRecords = publishedRecords.filter(
    (record) => Number(record.marks || 0) >= 40
  );

  const passPercentage =
    publishedRecords.length > 0
      ? (
          (passedRecords.length / publishedRecords.length) *
          100
        ).toFixed(1)
      : "0.0";

  const stats = [
    {
      title: "Total Academic Records",
      value: totalRecords.toLocaleString(),
      description: "Total grade entries",
      icon: Users,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-700",
    },
    {
      title: "Average GPA",
      value: averageGPA,
      description: "Published records",
      icon: Award,
      iconBg: "bg-violet-100",
      iconColor: "text-violet-700",
    },
    {
      title: "Pass Percentage",
      value: `${passPercentage}%`,
      description: "Based on published records",
      icon: TrendingUp,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-700",
    },
    {
      title: "Pending Grades",
      value: pendingRecords.length.toLocaleString(),
      description: "Awaiting publication",
      icon: Clock,
      iconBg: "bg-amber-100",
      iconColor: "text-amber-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <h3 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
                  {stat.value}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {stat.description}
                </p>
              </div>

              <div className={`rounded-xl p-3 ${stat.iconBg}`}>
                <Icon size={22} className={stat.iconColor} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
