// assets
import { People, StatusUp, UserSquare } from 'iconsax-reactjs';

// type
import { NavItemType } from 'types/menu';

// icons
const icons = {
  mahasiswa: People,
  daftar: UserSquare,
  status: StatusUp
};

// ==============================|| MENU ITEMS - DATA MAHASISWA ||============================== //

const dataMahasiswa: NavItemType = {
  id: 'group-data-mahasiswa',
  title: 'Data Mahasiswa',
  type: 'group',
  children: [
    {
      id: 'daftar-mahasiswa',
      title: 'Daftar Mahasiswa',
      type: 'collapse',
      icon: icons.mahasiswa,
      children: [
        {
          id: 'daftar-mahasiswa-per-angkatan',
          title: 'Per Angkatan',
          type: 'item',
          url: '/mahasiswa/angkatan',
          icon: icons.daftar
        },
        {
          id: 'status-mahasiswa',
          title: 'Status Mahasiswa',
          type: 'item',
          url: '/mahasiswa/status-mahasiswa',
          icon: icons.status,
          breadcrumbs: true
        }
      ]
    }
  ]
};

export default dataMahasiswa;
