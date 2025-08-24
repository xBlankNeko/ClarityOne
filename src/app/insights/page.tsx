import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Insights - ClarityOne",
  description: "Data insights and analytics",
};

export default function Insights() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Insights</h1>
      <div className="bg-white p-6 rounded-lg shadow-md border">
        <h2 className="text-xl font-semibold mb-4">Analytics Dashboard</h2>
        <p className="text-gray-600 mb-4">
          Get comprehensive insights into your data with advanced analytics and reporting tools.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded">
            <h3 className="font-medium">Performance Metrics</h3>
            <p className="text-sm text-gray-500">Track key performance indicators</p>
          </div>
          <div className="p-4 bg-gray-50 rounded">
            <h3 className="font-medium">Trend Analysis</h3>
            <p className="text-sm text-gray-500">Identify patterns and trends</p>
          </div>
        </div>
      </div>
    </div>
  );
}