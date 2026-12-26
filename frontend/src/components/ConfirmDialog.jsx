import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

const ConfirmDialog = ({ open, title = 'Confirm action', message, confirmText = 'Delete', onConfirm, onCancel, loading }) => (
  <Modal open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
    <div className="flex gap-4">
      <div className="mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100 text-danger">
        <AlertTriangle size={20} />
      </div>
      <div>
        <p className="text-darktext">{message}</p>
        <p className="mt-1 text-sm text-mutedtext">This action cannot be undone.</p>
      </div>
    </div>
    <div className="mt-6 flex justify-end gap-3">
      <button onClick={onCancel} className="btn-outline" disabled={loading}>Cancel</button>
      <button onClick={onConfirm} className="btn-danger" disabled={loading}>{loading ? 'Please wait...' : confirmText}</button>
    </div>
  </Modal>
);

export default ConfirmDialog;
