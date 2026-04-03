import { Shield, Users, Clock, Award, Wrench, Heart } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useScrollAnimation, useCountUp } from "@/hooks/useScrollAnimation";
import { useEffect } from "react";

const StatItem = ({ end, suffix, label }: { end: number; suffix: string; label: string }) => {
  const { ref, isVisible } = useScrollAnimation();
  const { count, startCounting } = useCountUp(end);
  useEffect(() => { if (isVisible) startCounting(); }, [isVisible]);
  return (
    <div ref={ref} className="text-center">
      <div className="text-3xl font-bold text-primary">{count}{suffix}</div>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
    </div>
  );
};

const About = () => {
  const anim = useScrollAnimation();
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 to-primary/5 py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About <span className="text-primary">Checks Spares</span></h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your trusted partner for quality auto spare parts since 2012. We connect car owners with genuine and aftermarket parts they need.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16">
        <div ref={anim.ref} className={`container mx-auto px-4 transition-all duration-700 ${anim.isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">Our Story</h2>
              <p className="text-muted-foreground mb-4">
                Founded in 2012, Checks Spares started as a small auto parts shop with a simple mission: make finding the right spare parts easy and affordable.
              </p>
              <p className="text-muted-foreground mb-4">
                Over the years, we've grown into one of the most trusted online auto parts retailers, serving thousands of customers across the country with our extensive catalog of genuine and aftermarket parts.
              </p>
              <p className="text-muted-foreground">
                Today, we carry over 200 brands and 50,000+ parts covering every major category from engine components to performance upgrades.
              </p>
            </div>
            <div className="rounded-2xl overflow-hidden">
              <img src="https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&h=400&fit=crop" alt="Our workshop" className="w-full h-80 object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "Quality First", desc: "Every part in our catalog meets strict quality standards." },
              { icon: Heart, title: "Customer Focus", desc: "Your satisfaction drives everything we do." },
              { icon: Wrench, title: "Expert Knowledge", desc: "Our team has decades of combined auto industry experience." },
              { icon: Clock, title: "Fast Service", desc: "Same-day dispatch and quick delivery nationwide." },
              { icon: Award, title: "Best Prices", desc: "Competitive pricing without compromising quality." },
              { icon: Users, title: "Community", desc: "Building lasting relationships with our customers." },
            ].map((item, i) => (
              <div key={i} className="bg-card border rounded-xl p-6 hover-lift">
                <item.icon className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatItem end={50000} suffix="+" label="Parts Delivered" />
            <StatItem end={15000} suffix="+" label="Happy Customers" />
            <StatItem end={200} suffix="+" label="Trusted Brands" />
            <StatItem end={12} suffix="" label="Years in Business" />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
