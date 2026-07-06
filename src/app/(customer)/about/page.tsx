import { Shield, Award, Users, MapPin } from "lucide-react";

export default function AboutPage() {
  return (
    <>
      <section className="bg-gradient-to-r from-primary to-accent py-12 md:py-16">
        <div className="container-page text-center text-white">
          <h1 className="heading-1 text-white mb-3">About ATM Crackers</h1>
          <p className="text-white/80 max-w-xl mx-auto">
            Premium crackers from the heart of Sivakasi, delivered with trust and safety.
          </p>
        </div>
      </section>

      <section className="section-spacing">
        <div className="container-page max-w-4xl">
          <div className="prose prose-lg max-w-none">
            <div className="card p-8 md:p-12 mb-8">
              <h2 className="heading-2 mb-4">Our Story</h2>
              <p className="text-text-secondary leading-relaxed mb-4">
                ATM Crackers has been a trusted name in the fireworks industry for over two decades.
                Based in Sivakasi, Tamil Nadu — the fireworks capital of India — we bring you the finest
                quality crackers at wholesale prices directly to your doorstep.
              </p>
              <p className="text-text-secondary leading-relaxed mb-4">
                Our journey began with a simple mission: make premium, safety-certified crackers accessible
                to every family celebrating festivals across India. Today, we serve thousands of happy
                customers across Tamil Nadu, Karnataka, Kerala, and Andhra Pradesh.
              </p>
              <p className="text-text-secondary leading-relaxed">
                Every product in our catalog undergoes rigorous safety testing and is certified by
                authorized bodies. We work directly with licensed manufacturers to ensure quality
                consistency and competitive pricing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { icon: Shield, label: "Safety First", value: "100%", desc: "Certified products" },
                { icon: Award, label: "Experience", value: "20+", desc: "Years in industry" },
                { icon: Users, label: "Customers", value: "50K+", desc: "Happy families" },
                { icon: MapPin, label: "Based in", value: "Sivakasi", desc: "Tamil Nadu, India" },
              ].map((stat) => (
                <div key={stat.label} className="card p-6 text-center">
                  <stat.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                  <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
                  <p className="text-sm font-medium text-text-primary">{stat.label}</p>
                  <p className="text-xs text-text-tertiary">{stat.desc}</p>
                </div>
              ))}
            </div>

            <div className="card p-8 md:p-12">
              <h2 className="heading-2 mb-4">Our Values</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { title: "Safety", desc: "Every product tested and certified. Safety instructions included with every order." },
                  { title: "Quality", desc: "Premium grade materials sourced from trusted manufacturers in Sivakasi." },
                  { title: "Value", desc: "Direct wholesale pricing with no middlemen. Best deals guaranteed." },
                ].map((v) => (
                  <div key={v.title} className="p-4 bg-bg-secondary rounded-xl">
                    <h3 className="font-semibold text-primary mb-2">{v.title}</h3>
                    <p className="text-sm text-text-secondary">{v.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
