'use client';

import { useState, useMemo } from 'react';
import Modal from '@/components/ui/Modal';
import Toast from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { useProfile } from '@/hooks/useProfile';
import Link from 'next/link';

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'xlsx' | 'docx' | 'txt' | 'pptx' | 'jpg' | 'png';
  size: string;
  modified: string;
  modifiedDate: Date;
  shared: boolean;
  owner: string;
}

type SortField = 'name' | 'date' | 'type' | 'shared';
type SortOrder = 'asc' | 'desc';

const getFileIcon = (type: string) => {
  switch (type) {
    case 'pdf': return { emoji: '📄', bg: 'bg-red-100' };
    case 'xlsx': return { emoji: '📊', bg: 'bg-green-100' };
    case 'docx': return { emoji: '📝', bg: 'bg-blue-100' };
    case 'txt': return { emoji: '📄', bg: 'bg-gray-100' };
    case 'pptx': return { emoji: '📋', bg: 'bg-orange-100' };
    case 'jpg':
    case 'png': return { emoji: '🖼️', bg: 'bg-purple-100' };
    default: return { emoji: '📄', bg: 'bg-gray-100' };
  }
};

export default function MyDocuments() {
  const { toasts, removeToast, showSuccess, showWarning } = useToast();
  const { currentProfile } = useProfile();
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterShared, setFilterShared] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const itemsPerPage = 5;

  // Sample documents data
  const [documents] = useState<Document[]>([
    {
      id: '1',
      name: 'Project Proposal.pdf',
      type: 'pdf',
      size: '2.3 MB',
      modified: '2 days ago',
      modifiedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      shared: true,
      owner: 'You'
    },
    {
      id: '2',
      name: 'Q4 Report.xlsx',
      type: 'xlsx',
      size: '1.8 MB',
      modified: '1 week ago',
      modifiedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      shared: false,
      owner: 'You'
    },
    {
      id: '3',
      name: 'Meeting Notes.docx',
      type: 'docx',
      size: '456 KB',
      modified: '3 days ago',
      modifiedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      shared: true,
      owner: 'Sarah Johnson'
    },
    {
      id: '4',
      name: 'Investment Strategy.pptx',
      type: 'pptx',
      size: '5.1 MB',
      modified: '5 days ago',
      modifiedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      shared: false,
      owner: 'You'
    },
    {
      id: '5',
      name: 'Portfolio Screenshot.png',
      type: 'png',
      size: '892 KB',
      modified: '1 day ago',
      modifiedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      shared: true,
      owner: 'Michael Chen'
    },
    {
      id: '6',
      name: 'Market Analysis.txt',
      type: 'txt',
      size: '45 KB',
      modified: '4 days ago',
      modifiedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      shared: false,
      owner: 'You'
    }
  ]);

  // Filtered and sorted documents
  const filteredAndSortedDocuments = useMemo(() => {
    let filtered = documents;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(doc => 
        doc.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(doc => doc.type === filterType);
    }

    // Apply shared filter
    if (filterShared !== 'all') {
      const isShared = filterShared === 'shared';
      filtered = filtered.filter(doc => doc.shared === isShared);
    }

    // Apply sorting
    return filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'date':
          comparison = a.modifiedDate.getTime() - b.modifiedDate.getTime();
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'shared':
          comparison = (a.shared ? 1 : 0) - (b.shared ? 1 : 0);
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [documents, searchQuery, filterType, filterShared, sortField, sortOrder]);

  // Paginated documents
  const paginatedDocuments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedDocuments.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedDocuments, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedDocuments.length / itemsPerPage);

  const handleSelectDocument = (documentId: string) => {
    const newSelected = new Set(selectedDocuments);
    if (newSelected.has(documentId)) {
      newSelected.delete(documentId);
    } else {
      newSelected.add(documentId);
    }
    setSelectedDocuments(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedDocuments.size === paginatedDocuments.length) {
      setSelectedDocuments(new Set());
    } else {
      setSelectedDocuments(new Set(paginatedDocuments.map(doc => doc.id)));
    }
  };

  const handleBatchDelete = () => {
    showWarning(`Delete ${selectedDocuments.size} documents? This action cannot be undone.`);
    // In a real app, implement actual deletion
    setTimeout(() => {
      setSelectedDocuments(new Set());
      showSuccess(`Successfully deleted ${selectedDocuments.size} documents`);
    }, 1000);
  };

  const handleBatchShare = () => {
    showSuccess(`Shared ${selectedDocuments.size} documents successfully`);
    setSelectedDocuments(new Set());
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleDocumentClick = (document: Document) => {
    setPreviewDocument(document);
  };

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      showSuccess(`Successfully uploaded ${files.length} file(s)`);
      setShowUploadModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="h-12 lg:h-0" />
      <div className="max-w-7xl mx-auto">
        {/* Header - responsive typography */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">My Documents</h1>
          <p className="text-sm lg:text-base text-gray-600">Manage and organize client financial documents</p>
        </div>

        {/* Current Profile Info - responsive layout */}
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 rounded-full p-2 flex-shrink-0">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-green-900 text-sm lg:text-base">Documents for: {currentProfile.name}</h3>
                <p className="text-xs lg:text-sm text-green-700 break-words">
                  {currentProfile.money} Portfolio • {currentProfile.assetClasses.join(', ')}
                </p>
              </div>
            </div>
            <Link 
              href="/setting"
              className="text-green-600 hover:text-green-800 text-sm font-medium whitespace-nowrap"
            >
              Switch Profile →
            </Link>
          </div>
        </div>
        
        <div className="bg-white p-4 lg:p-6 rounded-xl shadow-md border border-gray-100">
        {/* Header with actions - responsive layout */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-lg lg:text-xl font-semibold">Document Library</h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:gap-3 w-full sm:w-auto">
            {selectedDocuments.size > 0 && (
              <>
                <button 
                  onClick={handleBatchShare}
                  className="px-3 lg:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm lg:text-base"
                >
                  Share ({selectedDocuments.size})
                </button>
                <button 
                  onClick={handleBatchDelete}
                  className="px-3 lg:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm lg:text-base"
                >
                  Delete ({selectedDocuments.size})
                </button>
              </>
            )}
            <button 
              onClick={() => setShowUploadModal(true)}
              className="px-3 lg:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm lg:text-base"
            >
              Upload Document
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <div className="flex gap-3">
            <select
              value={`${sortField}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-') as [SortField, SortOrder];
                setSortField(field);
                setSortOrder(order);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
              <option value="type-asc">Type A-Z</option>
              <option value="shared-desc">Shared First</option>
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="pdf">PDF</option>
              <option value="xlsx">Excel</option>
              <option value="docx">Word</option>
              <option value="pptx">PowerPoint</option>
              <option value="png">Images</option>
              <option value="txt">Text</option>
            </select>
            <select
              value={filterShared}
              onChange={(e) => setFilterShared(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Documents</option>
              <option value="shared">Shared</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>

        {/* Documents list */}
        <div className="space-y-3">
          {/* Select all header */}
          {paginatedDocuments.length > 0 && (
            <div className="flex items-center p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
              <input
                type="checkbox"
                checked={selectedDocuments.size === paginatedDocuments.length && paginatedDocuments.length > 0}
                onChange={handleSelectAll}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="ml-3 text-sm font-medium text-gray-700">
                Select all ({paginatedDocuments.length} items)
              </span>
            </div>
          )}

          {paginatedDocuments.map((document) => {
            const fileIcon = getFileIcon(document.type);
            const isSelected = selectedDocuments.has(document.id);
            
            return (
              <div 
                key={document.id}
                className={`flex items-center justify-between p-4 border rounded-lg transition-all cursor-pointer ${
                  isSelected ? 'bg-blue-50 border-blue-300' : 'hover:bg-gray-50 border-gray-100'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleSelectDocument(document.id)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <div 
                    className={`w-10 h-10 ${fileIcon.bg} rounded-lg flex items-center justify-center cursor-pointer hover:scale-105 transition-transform`}
                    onClick={() => handleDocumentClick(document)}
                  >
                    {fileIcon.emoji}
                  </div>
                  <div onClick={() => handleDocumentClick(document)}>
                    <h3 className="font-medium text-gray-900 hover:text-blue-600">{document.name}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>Modified {document.modified}</span>
                      <span>{document.size}</span>
                      <span>Owner: {document.owner}</span>
                      {document.shared && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                          Shared
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => handleDocumentClick(document)}
                    className="text-blue-600 hover:text-blue-800 px-3 py-1 rounded-md hover:bg-blue-50 transition-colors"
                  >
                    Preview
                  </button>
                  <button className="text-blue-600 hover:text-blue-800 px-3 py-1 rounded-md hover:bg-blue-50 transition-colors">
                    Download
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {paginatedDocuments.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📄</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
            <div className="text-sm text-gray-700">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAndSortedDocuments.length)} of {filteredAndSortedDocuments.length} documents
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 text-sm border rounded-md ${
                    currentPage === page
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Document Preview Modal */}
      <Modal
        isOpen={!!previewDocument}
        onClose={() => setPreviewDocument(null)}
        title={previewDocument?.name}
        size="lg"
      >
        {previewDocument && (
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className={`w-12 h-12 ${getFileIcon(previewDocument.type).bg} rounded-lg flex items-center justify-center text-2xl`}>
                {getFileIcon(previewDocument.type).emoji}
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{previewDocument.name}</h3>
                <div className="text-sm text-gray-500 space-x-4">
                  <span>Size: {previewDocument.size}</span>
                  <span>Modified: {previewDocument.modified}</span>
                  <span>Owner: {previewDocument.owner}</span>
                </div>
              </div>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="text-gray-500">
                <div className="text-4xl mb-2">👁️</div>
                <p>Document preview would be displayed here</p>
                <p className="text-sm mt-2">
                  Preview functionality requires additional document rendering libraries
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setPreviewDocument(null)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Download
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Documents"
        size="md"
      >
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <input
              type="file"
              multiple
              onChange={handleUpload}
              className="hidden"
              id="file-upload"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="text-gray-500">
                <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-lg font-medium">Click to upload files</p>
                <p className="text-sm">or drag and drop</p>
                <p className="text-xs mt-2">PDF, DOC, XLS, PPT, TXT, Images up to 10MB</p>
              </div>
            </label>
          </div>
          <div className="flex justify-end space-x-3">
            <button 
              onClick={() => setShowUploadModal(false)}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Toast notifications */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={() => removeToast(toast.id)}
        />
      ))}
      </div>
    </div>
  );
}