'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Upload, Loader2, CheckCircle2, FileText, Clock, AlertCircle, RefreshCw, XCircle, Database } from 'lucide-react';
import { uploadDocuments, getDocuments } from '@/lib/api';
import DeleteDocumentButton from '@/components/DeleteDocumentButton';
import { useAdminSocketStore } from '@/lib/admin-socket-store';
import clsx from 'clsx';

type DocStatus = 'PENDING' | 'PROCESSING' | 'CHUNKED' | 'COMPLETED' | 'FAILED';

export default function VectorDBPage() {
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [documents, setDocuments] = useState<any[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { socket, joinRoom } = useAdminSocketStore();

  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    const docs = await getDocuments();
    setDocuments(docs);
  };

  useEffect(() => {
    if (!socket) return;
    
    joinRoom('admin-room');

    const handleStatusUpdate = (data: { documentIDs: string[], status: string }) => {
      setDocuments(prevDocs => 
        prevDocs.map(doc => 
          data.documentIDs.includes(doc.id) ? { ...doc, status: data.status } : doc
        )
      );
    };
    
    socket.on('document-status-update', handleStatusUpdate);
    
    return () => {
      socket.off('document-status-update', handleStatusUpdate);
    };
  }, [socket, joinRoom]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await uploadDocuments(files);
      if (res.success) {
        setSuccessMsg(res.message);
        fetchDocs(); 
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to upload files.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
    PENDING: { label: 'Pending', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
    PROCESSING: { label: 'Processing', color: 'bg-sky-50 text-sky-700 border-sky-200', icon: Loader2 },
    CHUNKED: { label: 'Chunked', color: 'bg-sky-50 text-sky-700 border-sky-200', icon: CheckCircle2 },
    COMPLETED: { label: 'Completed', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    FAILED: { label: 'Failed', color: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#0F172A] mb-1 flex items-center gap-2">
          <Database className="w-6 h-6 text-indigo-600" />
          Knowledge Base
        </h1>
        <p className="text-slate-500 text-sm">
          Upload documents to power the AI agent&apos;s RAG knowledge base.
          Supported: PDF, CSV, TXT.
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-6">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm mb-6">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Upload zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={clsx(
          "mb-8 border-2 border-dashed rounded-2xl p-12 text-center transition-all bg-white",
          dragOver ? "border-indigo-400 bg-indigo-50/50" : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50",
          uploading ? "opacity-70 pointer-events-none" : "cursor-pointer"
        )}
      >
        <div className="w-14 h-14 rounded-xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
          <Upload className="w-7 h-7 text-indigo-600" />
        </div>
        <p className="text-sm font-semibold text-[#0F172A] mb-1">
          Drop files here or click to upload
        </p>
        <p className="text-xs text-slate-500 mb-5">
          PDF, CSV, or TXT files up to 10MB each
        </p>
        <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm">
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Select Files
            </>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          multiple
          accept=".pdf,.csv,.txt"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={uploading}
        />
      </div>

      {/* Documents table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-semibold text-[#0F172A]">
            Documents ({documents.length})
          </h2>
          <button
            onClick={fetchDocs}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors shadow-sm border border-slate-200 text-slate-600"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600">
              No documents uploaded yet.
            </p>
            <p className="text-xs text-slate-400 mt-1">Upload some to the Vector DB to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left font-semibold text-slate-600 px-6 py-3.5">Filename</th>
                  <th className="text-left font-semibold text-slate-600 px-6 py-3.5">Status</th>
                  <th className="text-left font-semibold text-slate-600 px-6 py-3.5">Date</th>
                  <th className="text-right font-semibold text-slate-600 px-6 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => {
                  const config = statusConfig[doc.status] || statusConfig.PENDING;
                  const StatusIcon = config.icon;
                  return (
                    <tr
                      key={doc.id}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <FileText className="w-4.5 h-4.5 text-slate-400 flex-shrink-0" />
                          <span className="font-medium text-[#0F172A] truncate max-w-[250px]">
                            {doc.filename || doc.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${config.color}`}>
                          <StatusIcon className={`w-3 h-3 ${doc.status === 'PROCESSING' ? 'animate-spin' : ''}`} />
                          {config.label}
                        </span>
                        {doc.error && (
                          <p className="text-xs text-red-500 mt-1">{doc.error}</p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">
                        {new Date(doc.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end">
                          <DeleteDocumentButton documentId={doc.id} onSuccess={fetchDocs} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
