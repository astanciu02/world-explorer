import React, { useContext } from "react";
import Card from "react-bootstrap/Card";
import { Mail, Phone, MapPin } from "lucide-react";
import { LanguageContext } from "../store/Language/context.js";
import "../styles/contact.css";

export function Contact() {
  const { t } = useContext(LanguageContext);

  return (
    <main className="contact-page page-transition">

      <div className="contact-content">
        <h1 className="contact-title">{t("contactTitle")}</h1>
        <div className="contact-banner">
          <h3 className="contact-subtitle">{t("contactSubtitle")}</h3>
          <p>{t("contactHelp")}</p>
        </div>
      </div>

      <div className="contact-cards-grid">

        <Card className="contact-card">
            <Card.Body>
          <div className="contact-card-icon">
            <Phone size={20} strokeWidth={2} />
          </div>
          <Card.Title>{t("contactCallTitle")}</Card.Title>
          <Card.Text>
            <p>{t("contactCallText")} <a href="tel:+40773765963">+40 773 765 963</a></p>
          </Card.Text>
          </Card.Body>
        </Card>

        <Card className="contact-card">
            <Card.Body>
          <div className="contact-card-icon">
            <Mail size={20} strokeWidth={2} />
          </div>
          <Card.Title>{t("contactEmailTitle")}</Card.Title>
          <Card.Text>
            <p>{t("contactEmailText")}</p>
          </Card.Text>
            </Card.Body>
        </Card>

        <Card className="contact-card">
            <Card.Body>
          <div className="contact-card-icon">
            <MapPin size={20} strokeWidth={2} />
          </div>
          <Card.Title>{t("contactTripTitle")}</Card.Title>
          <Card.Text>
            <p>{t("contactTripText")}</p>
          </Card.Text>
            </Card.Body>
        </Card>

      </div>
    </main>
  );
}

export default Contact;
