import type { UserRole } from '../services/api/authApi';

export type NavIconName = 'inventory' | 'inbound' | 'outbound' | 'history' | 'catalog';

export interface NavItemConfig {
  id: NavIconName;
  path: string;
  desktopLabel: string;
  mobileLabel: string;
  pageTitle: string;
  roles: UserRole[];
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'inventory',
    path: '/',
    desktopLabel: 'داشبورد و موجودی',
    mobileLabel: 'موجودی',
    pageTitle: 'داشبورد و موجودی لحظه‌ای',
    roles: ['admin', 'clerk'],
  },
  {
    id: 'inbound',
    path: '/inbound',
    desktopLabel: 'ثبت ورود کالا',
    mobileLabel: 'ورود',
    pageTitle: 'ثبت بارنامه و ورود کالا',
    roles: ['admin', 'clerk'],
  },
  {
    id: 'outbound',
    path: '/outbound',
    desktopLabel: 'ثبت خروج کالا',
    mobileLabel: 'خروج',
    pageTitle: 'ثبت حواله و خروج کالا',
    roles: ['admin', 'clerk'],
  },
  {
    id: 'history',
    path: '/history',
    desktopLabel: 'تاریخچه و رهگیری',
    mobileLabel: 'تاریخچه',
    pageTitle: 'تاریخچه تراکنش‌ها و رهگیری',
    roles: ['admin', 'clerk'],
  },
  {
    id: 'catalog',
    path: '/catalog',
    desktopLabel: 'مدیریت کالاها',
    mobileLabel: 'کالاها',
    pageTitle: 'مدیریت کاتالوگ لوازم خانگی',
    roles: ['admin'], // فقط مدیر به کاتالوگ دسترسی دارد
  },
];