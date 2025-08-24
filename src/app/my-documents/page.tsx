import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Documents - ClarityOne",
  description: "Document management and storage",
};

export default function MyDocuments() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">My Documents</h1>
      <div className="bg-white p-6 rounded-lg shadow-md border">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Document Library</h2>
          <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Upload Document
          </button>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                📄
              </div>
              <div>
                <h3 className="font-medium">Project Proposal.pdf</h3>
                <p className="text-sm text-gray-500">Modified 2 days ago</p>
              </div>
            </div>
            <button className="text-blue-600 hover:text-blue-800">Download</button>
          </div>
          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                📊
              </div>
              <div>
                <h3 className="font-medium">Q4 Report.xlsx</h3>
                <p className="text-sm text-gray-500">Modified 1 week ago</p>
              </div>
            </div>
            <button className="text-blue-600 hover:text-blue-800">Download</button>
          </div>
          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-yellow-100 rounded flex items-center justify-center">
                📝
              </div>
              <div>
                <h3 className="font-medium">Meeting Notes.docx</h3>
                <p className="text-sm text-gray-500">Modified 3 days ago</p>
              </div>
            </div>
            <button className="text-blue-600 hover:text-blue-800">Download</button>
          </div>
        </div>
      </div>
    </div>
  );
}