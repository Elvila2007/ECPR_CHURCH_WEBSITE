import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';

const FileUploader = ({ label = 'Image', value, onChange, onFileSelect, accept = 'image/*' }) => {
  const [error, setError] = useState('');
  const ref = useRef();
  const isVideo = accept.includes('video');
  const isVideoValue = (url) => /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url || '') || (url || '').includes('/video/upload/');

  const handle = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) { setError('File must be under 20MB.'); return; }
    setError('');
    if (onFileSelect) onFileSelect(file);
    onChange(URL.createObjectURL(file));
    if (ref.current) ref.current.value = '';
  };

  const clear = () => { if (onFileSelect) onFileSelect(null); onChange(''); };

  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-start gap-4">
        {value ? (
          <div className="relative">
            {isVideo || isVideoValue(value) ? (
              <video src={value} controls className="h-28 w-44 rounded-md border border-gray-200 bg-black object-cover" />
            ) : (
              <img src={value} alt="Preview" className="h-24 w-24 rounded-md border border-gray-200 object-cover" />
            )}
            <button type="button" onClick={clear} className="absolute -right-2 -top-2 rounded-full bg-danger p-1 text-white" aria-label="Remove file"><X size={12} /></button>
          </div>
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-md border border-dashed border-gray-300 bg-lightgrey text-mutedtext"><Upload size={22} /></div>
        )}
        <div className="flex-1">
          <input ref={ref} type="file" accept={accept} onChange={handle} className="block w-full text-sm text-mutedtext file:mr-3 file:rounded-md file:border-0 file:bg-navy file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-blue-900" />
          <p className="mt-2 text-xs text-mutedtext">Upload {isVideo ? 'an MP4/WEBM/MOV video' : 'a PNG/JPG/WEBP/GIF image'} up to 20MB, or paste a URL below.</p>
          {error && <p className="mt-1 text-xs text-danger">{error}</p>}
          <input type="text" value={value && !value.startsWith('blob:') ? value : ''} onChange={(e) => { if (onFileSelect) onFileSelect(null); onChange(e.target.value); }} placeholder={isVideo ? 'https://... video URL' : 'https://... image URL'} className="input mt-2" />
        </div>
      </div>
    </div>
  );
};

export default FileUploader;
