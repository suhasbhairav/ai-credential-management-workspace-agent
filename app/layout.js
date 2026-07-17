import "./globals.css";

export const metadata = {
  title: "AI Credential Management Workspace Agent",
  description: "Audit secrets, rotate credentials, and protect AI workspaces before they drift into risk.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
