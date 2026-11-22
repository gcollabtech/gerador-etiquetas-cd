import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CollabLog — Centro de Distribuição",
  description:
    "Sistema Wharehouse , Gestão logistica e de Transportes - Tecnologia Collab.",
  keywords: [
    "CODE 128",
    "Etiquetas CD",
    "Armazenagem",
    "Centro de Distribuição",
    "WMS",
    "Código de Barras",
    "Big Master",
    "Collab",
  ],
  icons: {
    icon: "/logo/icone-collab-colorido-1-branco-mostarda.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D0E12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('cd-labels-theme');
                if (!theme || theme === 'dark') {
                  theme = 'light';
                  localStorage.setItem('cd-labels-theme', 'light');
                }
                document.documentElement.setAttribute('data-theme', theme);
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="antialiased min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--collab-mostarda)] selection:text-black">
        {children}
      </body>
    </html>
  );
}

