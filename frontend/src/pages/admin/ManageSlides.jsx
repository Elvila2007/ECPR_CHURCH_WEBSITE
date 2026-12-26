import AdminResourceManager from '../../components/AdminResourceManager';

const fields = [
  { name: 'eyebrow', label: 'Eyebrow', placeholder: 'WELCOME TO ECPR' },
  { name: 'displayOrder', label: 'Display order', type: 'number' },
  { name: 'title', label: 'Title', required: true, full: true },
  { name: 'subtitle', label: 'Subtitle', type: 'textarea', full: true },
  { name: 'image', label: 'Background image URL', full: true, placeholder: 'https://...' },
  { name: 'primaryLabel', label: 'Primary button label' },
  { name: 'primaryTo', label: 'Primary button link', placeholder: '/about' },
  { name: 'secondaryLabel', label: 'Secondary button label' },
  { name: 'secondaryTo', label: 'Secondary button link', placeholder: '/events' },
  { name: 'isActive', label: 'Active', type: 'checkbox' },
];

export default function ManageSlides() {
  return <AdminResourceManager title="Hero Slides" subtitle="Control the homepage rotating hero banner." endpoint="/slides" fields={fields} empty={{ displayOrder: 0, primaryTo: '/about', secondaryTo: '/events', isActive: true }} columns={[{ name: 'title', label: 'Title' }, { name: 'eyebrow', label: 'Eyebrow' }, { name: 'displayOrder', label: 'Order' }, { name: 'isActive', label: 'Active', type: 'bool' }]} />;
}
