// third-party

// assets
import { DocumentText } from 'iconsax-reactjs';

// types
import { NavItemType } from 'types/menu';

// icons
const icons = {
  converter: DocumentText
};

// ==============================|| MENU ITEMS - CONVERTER ||============================== //

const converter: NavItemType = {
  id: 'group-converter',
  title: 'Tools',
  type: 'group',
  children: [
    {
      id: 'converter',
      title: 'LLM to DOCX',
      type: 'item',
      url: '/converter',
      icon: icons.converter
    }
  ]
};

export default converter;
