import Link from "next/link";
import { getIcon, formatPrice } from "../lib/helpers";

function ServiceCard({ service }) {
  return (
    <div className="card service-card h-100 shadow-sm">
      <div className="card-body d-flex flex-column">
        <div className="service-icon">
          <i className={`fa-solid ${getIcon(service.category)}`}></i>
        </div>

        <span className="badge category-badge align-self-start mb-2">{service.category}</span>
        <h5 className="card-title">{service.name}</h5>
        <p className="text-muted small flex-grow-1">{service.description}</p>

        <ul className="service-meta list-unstyled">
          <li>
            <i className="fa-regular fa-clock me-2"></i>
            About {service.duration} minutes
          </li>
          <li>
            <i className="fa-solid fa-shield-halved me-2"></i>
            {service.warranty} days warranty
          </li>
        </ul>

        <div className="d-flex justify-content-between align-items-center">
          <span className="service-price">{formatPrice(service.price)}</span>
          <Link href={`/book?service=${service.id}`} className="btn btn-primary btn-sm">
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ServiceCard;
