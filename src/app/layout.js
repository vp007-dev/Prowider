import "./globals.css";

export const metadata = {
  title: "Prowider - Mini Lead Distribution System",
  description: "A high-performance real-time lead routing and fair round-robin allocation engine.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
