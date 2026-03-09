import React, { useState, useCallback } from 'react';
import { Upload, X, Image, Loader2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

/**
 * CloudinaryUploader Component
 * Handles image uploads to Cloudinary with signed uploads
 * 
 * @param {function} onUpload - Callback with uploaded image data {url, public_id}
 * @param {string} folder - Target folder in Cloudinary (products, logos, watermarks)
 * @param {string} currentImage - Current image URL to display
 * @param {function} onRemove - Callback when image is removed
 * @param {string} className - Additional CSS classes
 */
const CloudinaryUploader = ({ 
  onUpload, 
  folder = 'products', 
  currentImage = null,
  onRemove,
  className = '',
  label = 'Télécharger une image',
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  maxSize = 5 * 1024 * 1024, // 5MB default
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(currentImage);
  const [dragOver, setDragOver] = useState(false);

  const getUploadSignature = async () => {
    const token = localStorage.getItem('ebb_token');
    const response = await fetch(`${BACKEND_URL}/api/cloudinary/signature?folder=${folder}/`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Failed to get upload signature');
    }
    
    return response.json();
  };

  const uploadToCloudinary = async (file) => {
    setUploading(true);
    setError(null);

    try {
      // Validate file size
      if (file.size > maxSize) {
        throw new Error(`Fichier trop volumineux. Maximum: ${Math.round(maxSize / 1024 / 1024)}MB`);
      }

      // Get signed upload params from backend
      const signatureData = await getUploadSignature();

      // Create form data for Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signatureData.api_key);
      formData.append('timestamp', signatureData.timestamp);
      formData.append('signature', signatureData.signature);
      formData.append('folder', signatureData.folder);

      // Upload directly to Cloudinary
      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signatureData.cloud_name}/image/upload`,
        { method: 'POST', body: formData }
      );

      if (!uploadResponse.ok) {
        throw new Error('Upload failed');
      }

      const result = await uploadResponse.json();
      
      // Set preview and call callback
      setPreview(result.secure_url);
      
      if (onUpload) {
        onUpload({
          url: result.secure_url,
          public_id: result.public_id,
          format: result.format,
          width: result.width,
          height: result.height,
        });
      }

    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Erreur lors du téléchargement');
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadToCloudinary(file);
    }
  }, [folder, maxSize]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      uploadToCloudinary(file);
    }
  }, [folder, maxSize]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleRemove = useCallback(() => {
    setPreview(null);
    if (onRemove) {
      onRemove();
    }
  }, [onRemove]);

  return (
    <div className={`relative ${className}`}>
      {preview ? (
        // Preview mode
        <div className="relative group">
          <img 
            src={preview} 
            alt="Preview" 
            className="w-full h-40 object-cover rounded-lg border border-gray-200"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
            <label className="cursor-pointer p-2 bg-white rounded-full hover:bg-gray-100">
              <Upload className="w-5 h-5 text-gray-700" />
              <input 
                type="file" 
                accept={accept}
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
            {onRemove && (
              <button 
                type="button"
                onClick={handleRemove}
                className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      ) : (
        // Upload mode
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer
            transition-colors
            ${dragOver 
              ? 'border-amber-500 bg-amber-50' 
              : 'border-gray-300 hover:border-amber-400 hover:bg-amber-50/50'
            }
            ${uploading ? 'pointer-events-none opacity-60' : ''}
          `}
        >
          <label className="cursor-pointer block">
            {uploading ? (
              <div className="flex flex-col items-center">
                <Loader2 className="w-10 h-10 text-amber-600 animate-spin" />
                <span className="mt-2 text-sm text-gray-500">Téléchargement...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <Image className="w-10 h-10 text-gray-400" />
                <span className="mt-2 text-sm font-medium text-gray-700">{label}</span>
                <span className="mt-1 text-xs text-gray-500">
                  Glissez-déposez ou cliquez pour sélectionner
                </span>
                <span className="mt-1 text-xs text-gray-400">
                  JPG, PNG, WebP • Max {Math.round(maxSize / 1024 / 1024)}MB
                </span>
              </div>
            )}
            <input 
              type="file" 
              accept={accept}
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mt-2 text-sm text-red-600 flex items-center gap-1">
          <X className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
};

export default CloudinaryUploader;
