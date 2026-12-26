import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';

const ImageUpload = ({ label = 'Image', value, onChange, accept = 'image/*', helper }) => {
  const [preview, setPreview] = useState(value || '');

  useEffect(() => {
    if (!value) { setPreview(''); return; }
    if (typeof value === 'string') setPreview(value);
    else {
      const url = URL.createObjectURL(value);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [value]);

  return (
    <div>
      {label && <label className="label">{label}</label>}
      <div className="flex items-start gap-4">
        <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-md border border-gray-300 bg-lightgrey">
          {preview ? (
            accept.startsWith('video') && typeof value !== 'string' ? (
              <video src={preview} className="h-full w-full object-cover" />
            ) : accept.startsWith('video') && typeof value === 'string' && value ? (
              <video src={preview} className="h-full w-full object-cover" />
            ) : (
              <img src={preview} alt="Preview" className="h-full w-full object-cover" />
            )
          ) : (
            <Upload className="text-mutedtext" size={24} />
          )}
        </div>
        <div className="flex-1">
          <input type="file" accept={accept} onChange={(e) => onChange(e.target.files?.[0] || null)} className="block w-full text-sm text-darktext file:mr-4 file:rounded-md file:border-0 file:bg-navy file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-[#1d2f57]" />
          {helper && <p className="mt-2 text-xs text-mutedtext">{helper}</p>}
          {value && typeof value !== 'string' && <p className="mt-1 text-xs text-mutedtext">Selected: {value.name}</p>}
        </div>
      </div>
    </div>
  );
};

export default ImageUpload;
