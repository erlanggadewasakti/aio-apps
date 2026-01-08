// assets
import { Book1, Teacher } from 'iconsax-reactjs';

// type
import { NavItemType } from 'types/menu';

// icons
const icons = {
  dosen: Teacher,
  aktivitas: Book1
};

// ==============================|| MENU ITEMS - DATA DOSEN ||============================== //

const dataDosen: NavItemType = {
  id: 'group-data-dosen',
  title: 'Data Dosen',
  type: 'group',
  children: [
    {
      id: 'aktivitas-dosen',
      title: 'Aktivitas Dosen',
      type: 'item',
      url: '/dosen/aktivitas-dosen',
      icon: icons.aktivitas,
      breadcrumbs: true
    }
  ]
};

export default dataDosen;
