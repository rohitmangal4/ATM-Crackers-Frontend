"use client";

import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { useState } from "react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <section className="bg-gradient-to-r from-primary to-accent py-12 md:py-16">
        <div className="container-page text-center text-white">
          <h1 className="heading-1 text-white mb-3">Contact Us</h1>
          <p className="text-white/80 max-w-xl mx-auto">
            Have questions? We&apos;re here to help. Reach out through any channel below.
          </p>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-page max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Contact info */}
            <div className="lg:col-span-2 space-y-4">
              {[
                { icon: Phone, label: "Phone", value: "+91 98765 43210", href: "tel:+919876543210" },
                { icon: Mail, label: "Email", value: "info@atmcrackers.com", href: "mailto:info@atmcrackers.com" },
                { icon: MapPin, label: "Address", value: "ATM Crackers, Main Road, Sivakasi, Tamil Nadu - 626123" },
                { icon: Clock, label: "Hours", value: "Mon-Sat: 9AM - 8PM\nSunday: 10AM - 6PM" },
              ].map((item) => (
                <div key={item.label} className="card p-5 flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-soft-red flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{item.label}</p>
                    {item.href ? (
                      <a href={item.href} className="text-sm text-primary hover:underline">{item.value}</a>
                    ) : (
                      <p className="text-sm text-text-secondary whitespace-pre-line">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Contact form */}
            <div className="lg:col-span-3">
              <div className="card p-6 md:p-8">
                {submitted ? (
                  <div className="text-center py-8">
                    <div className="text-5xl mb-4">✉️</div>
                    <h2 className="heading-2 mb-2">Message Sent!</h2>
                    <p className="body-large">Thank you for reaching out. We&apos;ll get back to you within 24 hours.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <h2 className="heading-3 mb-6">Send us a Message</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-sm font-medium text-text-primary mb-1 block">Name *</label>
                        <input className="input w-full" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your Name" />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-text-primary mb-1 block">Phone</label>
                        <input className="input w-full" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="text-sm font-medium text-text-primary mb-1 block">Email *</label>
                      <input className="input w-full" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" />
                    </div>
                    <div className="mb-6">
                      <label className="text-sm font-medium text-text-primary mb-1 block">Message *</label>
                      <textarea className="input w-full min-h-[120px] resize-none" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help you?" />
                    </div>
                    <button type="submit" className="btn btn-primary btn-lg w-full sm:w-auto">
                      <Send className="w-4 h-4 mr-2" />
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
