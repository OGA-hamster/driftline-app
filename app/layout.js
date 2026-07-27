import './globals.css';

export const metadata = {
  title: "Driftline — swap, don't wait",
  description: 'Battery-swap network for e-bikes and e-scooters.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
