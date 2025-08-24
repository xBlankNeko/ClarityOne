import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Simulator - ClarityOne",
  description: "Simulation and modeling tools",
};

export default function Simulator() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Simulator</h1>
      <div className="bg-white p-6 rounded-lg shadow-md border">
        <h2 className="text-xl font-semibold mb-4">Simulation Tools</h2>
        <p className="text-gray-600 mb-4">
          Run simulations and models to test scenarios and predict outcomes.
        </p>
        <div className="space-y-4">
          <div className="p-4 border rounded-lg">
            <h3 className="font-medium mb-2">Scenario Planning</h3>
            <p className="text-sm text-gray-500 mb-3">Model different business scenarios</p>
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Start Simulation
            </button>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-medium mb-2">Risk Assessment</h3>
            <p className="text-sm text-gray-500 mb-3">Analyze potential risks and impacts</p>
            <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
              Run Assessment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}