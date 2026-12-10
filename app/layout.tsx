import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'AIM STUDIO · 练枪室',
  icons: { icon: '/favicon.svg' },
  description: '无需注册，打开即练。定位、跟枪和舒尔特方块，让每一次瞄准更精准。',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}

