import type { Metadata, Viewport } from 'next';
import './style.css';
export const metadata: Metadata = { title: 'Làn Sóng · Radio Việt Nam', description: 'Nghe radio Việt Nam trực tiếp và lưu các kênh yêu thích.' };
export const viewport: Viewport = { themeColor: '#142025' };
export default function Layout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="vi"><body>{children}</body></html>;
}
