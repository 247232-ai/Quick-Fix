import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { ToastProvider } from "./components/ToastProvider";

export const metadata = {
  title: "QuickFix - Online Repair Booking",
  description: "Book phone, laptop, AC, plumbing and electrical repairs online",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <Navbar />
          <main className="main-content">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
