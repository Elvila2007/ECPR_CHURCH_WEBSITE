import AdminResourceManager from '../../components/AdminResourceManager';

const fields = [
  { name: 'name', label: 'Campaign name', required: true, full: true },
  { name: 'goalAmount', label: 'Goal amount', type: 'number' },
  { name: 'currency', label: 'Currency', placeholder: 'RWF' },
  { name: 'deadline', label: 'Deadline', type: 'datetime' },
  { name: 'image', label: 'Image URL', full: true, placeholder: 'https://...' },
  { name: 'description', label: 'Description', type: 'textarea', full: true },
  { name: 'isActive', label: 'Active', type: 'checkbox' },
];

export default function ManageCampaigns() {
  return <AdminResourceManager title="Campaigns" subtitle="Create fundraising campaigns and track their progress." endpoint="/campaigns" fields={fields} empty={{ currency: 'RWF', isActive: true }} columns={[{ name: 'name', label: 'Campaign' }, { name: 'goalAmount', label: 'Goal' }, { name: 'deadline', label: 'Deadline', type: 'date' }, { name: 'isActive', label: 'Active', type: 'bool' }]} />;
}
