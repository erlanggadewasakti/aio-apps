// project-imports
import converter from './converter';
import dataDosen from './dosen';
import dataMahasiswa from './mahasiswa';

// types
import { NavItemType } from 'types/menu';

// ==============================|| MENU ITEMS ||============================== //

const menuItems: { items: NavItemType[] } = {
  items: [converter, dataMahasiswa, dataDosen]
};

export default menuItems;
