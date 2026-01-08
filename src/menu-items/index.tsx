// project-imports
import dataDosen from './dosen';
import dataMahasiswa from './mahasiswa';

// types
import { NavItemType } from 'types/menu';

// ==============================|| MENU ITEMS ||============================== //

const menuItems: { items: NavItemType[] } = {
  items: [dataMahasiswa, dataDosen]
};

export default menuItems;
