import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meetings - ClarityOne",
  description: "Meeting management and scheduling",
};

export default function Meetings() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Meetings</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4">Upcoming Meetings</h2>
          <div className="space-y-3">
            <div className="p-3 border-l-4 border-blue-500 bg-blue-50">
              <h3 className="font-medium">Team Standup</h3>
              <p className="text-sm text-gray-600">Today at 9:00 AM</p>
            </div>
            <div className="p-3 border-l-4 border-green-500 bg-green-50">
              <h3 className="font-medium">Project Review</h3>
              <p className="text-sm text-gray-600">Tomorrow at 2:00 PM</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4">Meeting Tools</h2>
          <div className="space-y-3">
            <button className="w-full p-3 text-left border rounded-lg hover:bg-gray-50">
              Schedule New Meeting
            </button>
            <button className="w-full p-3 text-left border rounded-lg hover:bg-gray-50">
              Join Meeting
            </button>
            <button className="w-full p-3 text-left border rounded-lg hover:bg-gray-50">
              Meeting History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}