import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard - ClarityOne",
  description: "Main dashboard for ClarityOne application",
};

export default function Dashboard() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-2">Quick Stats</h2>
          <p className="text-gray-600">Overview of your key metrics and activities</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-2">Recent Activity</h2>
          <p className="text-gray-600">Latest updates and changes</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-2">Upcoming Meetings</h2>
          <p className="text-gray-600">Your scheduled meetings and events</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-2">Documents</h2>
          <p className="text-gray-600">Recently accessed documents</p>
        </div>
      </div>
    </div>
  );
}