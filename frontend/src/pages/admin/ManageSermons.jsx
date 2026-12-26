import AdminResourceManager from '../../components/AdminResourceManager';

const fields = [
  { name: 'title', label: 'Title', required: true, full: true },
  { name: 'speaker', label: 'Speaker' },
  { name: 'series', label: 'Series' },
  { name: 'scripture', label: 'Scripture' },
  { name: 'duration', label: 'Duration (e.g. 42:15)' },
  { name: 'mediaType', label: 'Media type', type: 'select', options: ['video', 'audio', 'notes'] },
  { name: 'preachedAt', label: 'Date preached', type: 'datetime' },
  { name: 'mediaUrl', label: 'Media URL (YouTube, MP4, MP3)', full: true, placeholder: 'https://...' },
  { name: 'thumbnail', label: 'Thumbnail URL', full: true, placeholder: 'https://...' },
  { name: 'notesUrl', label: 'Sermon notes URL', full: true, placeholder: 'https://...' },
  { name: 'description', label: 'Description', type: 'textarea', full: true },
  { name: 'isPublished', label: 'Published', type: 'checkbox' },
];

export default function ManageSermons() {
  return <AdminResourceManager title="Sermons" subtitle="Publish videos, audio messages, and sermon notes." endpoint="/sermons" fields={fields} empty={{ mediaType: 'video', isPublished: true }} columns={[{ name: 'title', label: 'Title' }, { name: 'speaker', label: 'Speaker' }, { name: 'series', label: 'Series' }, { name: 'preachedAt', label: 'Date', type: 'date' }, { name: 'isPublished', label: 'Published', type: 'bool' }]} />;
}
