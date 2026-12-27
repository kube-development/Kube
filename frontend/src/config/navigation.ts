import type { UserRole } from '../services/api/authApi';

export type NavIconName = 'inventory' | 'inbound' | 'outbound' | 'history' | 'catalog';

export interface NavItemConfig {
  id: NavIconName;
  path: string;
  desktopLabel: string;
  mobileLabel: string;
  pageTitle: string;
  mobilePageTitle: string;
  roles: UserRole[];
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'inventory',
    path: '/',
    desktopLabel: 'داشبورد و موجودی',
    mobileLabel: 'موجودی',
    pageTitle: 'داشبورد و موجودی لحظه‌ای',
    mobilePageTitle: 'موجودی انبار',
    roles: ['admin', 'clerk'],
  },
  {
    id: 'inbound',
    path: '/inbound',
    desktopLabel: 'ثبت ورود کالا',
    mobileLabel: 'ورود',
    pageTitle: 'ثبت بارنامه و ورود کالا',
    mobilePageTitle: 'ورود کالا',
    roles: ['admin', 'clerk'],
  },
  {
    id: 'outbound',
    path: '/outbound',
    desktopLabel: 'ثبت خروج کالا',
    mobileLabel: 'خروج',
    pageTitle: 'ثبت حواله و خروج کالا',
    mobilePageTitle: 'خروج کالا',
    roles: ['admin', 'clerk'],
  },
  {
    id: 'history',
    path: '/history',
    desktopLabel: 'تاریخچه و رهگیری',
    mobileLabel: 'تاریخچه',
    pageTitle: 'تاریخچه تراکنش‌ها و رهگیری',
    mobilePageTitle: 'تاریخچه',
    roles: ['admin', 'clerk'],
  },
  {
    id: 'catalog',
    path: '/catalog',
    desktopLabel: 'مدیریت کالاها',
    mobileLabel: 'کالاها',
    pageTitle: 'مدیریت کاتالوگ لوازم خانگی',
    mobilePageTitle: 'کاتالوگ کالا',
    roles: ['admin'], // فقط مدیر به کاتالوگ دسترسی دارد
  },
];