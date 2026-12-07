import { Playfair_Display, Lora, Courier_Prime } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-titulo',
});

const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-corpo',
});

const courier = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
});

export const metadata = {
  title: 'Poupança de Sophia & Ícaro',
  description:
    'Calculadora de juros compostos feita com amor pelo papai para Sophia e Ícaro.',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="pt-BR"
      className={`${playfair.variable} ${lora.variable} ${courier.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
