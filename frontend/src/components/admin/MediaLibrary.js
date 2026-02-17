import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Image, Upload, Copy, Check, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MediaLibrary = ({ files, onRefresh }) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`${API}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Image uploaded successfully');
      onRefresh();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (filename) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    try {
      await axios.delete(`${API}/uploads/${filename}`);
      toast.success('File deleted');
      onRefresh();
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  return (
    <div data-testid="media-section">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold">Media Library</h3>
            <p className="text-sm text-slate-600 mt-1">Upload and manage images for cards, articles, and site content</p>
          </div>
          <div>
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
              className="btn-primary flex items-center gap-2" data-testid="upload-media-btn">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
          </div>
        </div>

        {files.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
            <Image className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 mb-2">No media files uploaded yet</p>
            <p className="text-sm text-slate-500">Upload images to use in cards and articles</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {files.map((file) => (
              <MediaFileCard key={file.filename} file={file} onDelete={() => handleDelete(file.filename)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const MediaFileCard = ({ file, onDelete }) => {
  const [copied, setCopied] = useState(false);
  const fullUrl = `${BACKEND_URL}${file.url}`;

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success('URL copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy URL');
    }
  };

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden group">
      <div className="aspect-square bg-slate-100 relative">
        <img src={fullUrl} alt={file.filename} className="w-full h-full object-cover"
          onError={(e) => { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23f1f5f9" width="100" height="100"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-size="12">No preview</text></svg>'; }} />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button onClick={copyUrl} className="p-2 bg-white rounded-full hover:bg-slate-100" title="Copy URL">
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
          </button>
          <button onClick={onDelete} className="p-2 bg-white rounded-full hover:bg-red-100" title="Delete">
            <Trash2 className="h-4 w-4 text-red-600" />
          </button>
        </div>
      </div>
      <div className="p-2">
        <p className="text-xs text-slate-600 truncate" title={file.filename}>{file.filename}</p>
        <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
      </div>
    </div>
  );
};

export default MediaLibrary;
