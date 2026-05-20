import React from "react";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";
import { Mail, Phone, MapPin } from "lucide-react";
import "../styles/contact.css";

export function Contact() {
  return (
    <main className="contact-page">

      <div className="contact-content">
        <h1 className="contact-title">Contact Us</h1>
        <div className="contact-banner">
          <h3 className="contact-subtitle">How can we help?</h3>
          <p>We're here for you 24 hours 7 days a week!</p>
        </div>
      </div>

      <div className="contact-cards-grid">

        <Card className="contact-card">
            <Card.Body>
          <div className="contact-card-icon">
            <Phone size={20} strokeWidth={2} />
          </div>
          <Card.Title>Call us</Card.Title>
          <Card.Text>
            <p>Call us on <a href="tel:+40773765963">+40 773 765 963</a></p>
          </Card.Text>
          </Card.Body>
        </Card>

        <Card className="contact-card">
            <Card.Body>
          <div className="contact-card-icon">
            <Mail size={20} strokeWidth={2} />
          </div>
          <Card.Title>Email us</Card.Title>
          <Card.Text>
            <p>Send us your question and we'll reach out as soon as possible</p>
          </Card.Text>
            </Card.Body>
        </Card>

        <Card className="contact-card">
            <Card.Body>
          <div className="contact-card-icon">
            <MapPin size={20} strokeWidth={2} />
          </div>
          <Card.Title>On your trip or on your way?</Card.Title>
          <Card.Text>
            <p>Call the local number in your Essential Trip Information</p>
          </Card.Text>
            </Card.Body>
        </Card>

      </div>
    </main>
  );
}

export default Contact;

