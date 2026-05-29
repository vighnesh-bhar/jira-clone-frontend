import { useRef } from 'react';
import { Paperclip } from 'lucide-react';

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

const FileUploadButton = ({ onUpload, disabled }) => {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > MAX_SIZE) {
      alert('File too large. Maximum size is 10 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onUpload({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        dataUrl: reader.result,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-foreground-muted border border-border rounded hover:bg-surface transition-colors disabled:opacity-50"
      >
        <Paperclip size={14} />
        Attach file
      </button>
    </>
  );
};

export default FileUploadButton;
