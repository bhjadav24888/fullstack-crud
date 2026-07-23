import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: "Aura Student Portal",
  description: "A modern student registration and management system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <Link href="/" className="nav-logo">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
              <path d="M11.584 2.299a.75.75 0 0 1 .832 0l9 6a.75.75 0 0 1 0 1.248l-9 6a.75.75 0 0 1-.832 0l-9-6a.75.75 0 0 1 0-1.248l9-6ZM12 12.518 19.52 7.5 12 2.482 4.48 7.5 12 12.518Z" />
              <path d="M3.72 13.88a.75.75 0 0 1 1.06-.04l7.22 6.42 7.22-6.42a.75.75 0 1 1 1 1.12l-7.72 6.87a.75.75 0 0 1-.96 0l-7.72-6.87a.75.75 0 0 1-.1-.99Z" />
            </svg>
            <span>AuraStudent</span>
          </Link>
          <ul className="nav-links">
            <li>
              <Link href="/" className="nav-link">Directory</Link>
            </li>
            <li>
              <Link href="/register" className="nav-link">Register</Link>
            </li>
            <li>
              <Link href="/admin" className="nav-link">Admin</Link>
            </li>
          </ul>
        </nav>
        <main className="app-container">{children}</main>
      </body>
    </html>
  );
}
