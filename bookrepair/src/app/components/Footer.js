import Link from "next/link";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-5">
            <h4 className="text-white">
              <i className="fa-solid fa-screwdriver-wrench me-2 brand-icon"></i>
              QuickFix
            </h4>
            <p>Book a trusted technician online for your phone, laptop, AC, plumbing and more. Fast, simple and tracked from start to finish.</p>
          </div>

          <div className="col-6 col-md-3">
            <h6 className="text-white">Quick Links</h6>
            <Link href="/services">Our Services</Link>
            <Link href="/book">Book a Repair</Link>
            <Link href="/track">Track Booking</Link>
          </div>

          <div className="col-6 col-md-4">
            <h6 className="text-white">Working Hours</h6>
            <p className="mb-1">Monday to Saturday</p>
            <p className="mb-1">9:00 AM - 6:00 PM</p>
            <p className="mb-0">Lahore, Pakistan</p>
          </div>
        </div>
        <p className="footer-bottom mb-0">© 2026 QuickFix. Online Repair Booking System.</p>
      </div>
    </footer>
  );
}

export default Footer;
