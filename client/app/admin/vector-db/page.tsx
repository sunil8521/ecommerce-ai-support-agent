'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Upload, Loader2, CheckCircle2, FileText, Clock, AlertCircle } from 'lucide-react';
import { uploadDocuments, getDocuments } from '@/lib/api';
import DeleteDocumentButton from '@/components/DeleteDocumentButton';
import { useAdminSocketStore } from '@/lib/admin-socket-store';

export default function VectorDBPage() {
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [documents, setDocuments] = useState<any[]>([]);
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
    
    // Subscribe to the admin-room to receive updates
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
  }, [socket]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await handleUpload(e.target.files);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async (files: FileList) => {
    setUploading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await uploadDocuments(files);
      if (res.success) {
        setSuccessMsg(res.message);
        fetchDocs(); // Refresh the list with the new uploads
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Vector Database Management</h1>
        <p className="text-slate-500 text-sm leading-relaxed max-w-2xl">
          Upload and manage documents for Retrieval-Augmented Generation (RAG). Files are automatically chunked, embedded, and indexed.
        </p>
      </div>

      {/* Upload Section */}
      <section id="upload">
        <div className="premium-card p-6 space-y-6">
          <p className="text-sm text-slate-500">
            Upload policy documents, FAQs, or product guides. Files will be chunked, embedded, and stored in Supabase pgvector for RAG retrieval.
          </p>
          
          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            multiple 
            accept=".txt,.pdf,.csv"
            onChange={handleFileChange}
          />
          
          <div 
            onClick={!uploading ? handleUploadClick : undefined}
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
              uploading ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-70' : 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 cursor-pointer'
            }`}
          >
            {uploading ? (
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mx-auto mb-4" />
            ) : (
              <Upload className="w-10 h-10 text-slate-400 mx-auto mb-4" />
            )}
            
            <p className="text-base font-semibold text-slate-700">
              {uploading ? 'Uploading and Processing...' : 'Drop files here or click to upload'}
            </p>
            <p className="text-sm text-slate-400 mt-2">Supports PDF, TXT, CSV — Max 10MB per file</p>
          </div>

          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {successMsg}
            </div>
          )}
          
          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-sm font-medium">
              {errorMsg}
            </div>
          )}

        </div>
      </section>

      {/* Policies Management */}
      <section id="policies">
        <div className="premium-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
            <div>
              <p className="text-sm font-semibold text-slate-900">{documents.length} documents</p>
              <p className="text-[11px] text-slate-400">These documents are actively used by the support agent</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {documents.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-sm">No documents found. Upload some to the Vector DB.</div>
            )}
            {documents.map((policy: any) => (
              <div key={policy.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/80 transition-colors">
                {/* Icon */}
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-slate-500" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{policy.filename}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Uploaded {new Date(policy.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Status */}
                <div className="shrink-0">
                  {policy.status === 'COMPLETED' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                      <CheckCircle2 className="w-3 h-3" /> Indexed
                    </span>
                  ) : policy.status === 'FAILED' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-100">
                      <AlertCircle className="w-3 h-3" /> Failed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-100">
                      <Clock className="w-3 h-3" /> {policy.status}
                    </span>
                  )}
                </div>

                {/* Delete */}
                <DeleteDocumentButton documentId={policy.id} onSuccess={fetchDocs} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
