import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/constants";

const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground">
      {/* Newsletter */}
      <div className="bg-primary py-10">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold text-primary-foreground mb-2">Stay Updated</h3>
          <p className="text-primary-foreground/80 mb-4">Get the latest deals and new arrivals in your inbox</p>
          <form className="flex gap-2 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <Input placeholder="Enter your email" className="bg-primary-foreground text-foreground" />
            <Button variant="secondary">Subscribe</Button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 font-bold text-xl mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground text-sm font-black">CS</div>
              Checks Spares
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed mb-4">
              Your trusted source for quality auto spare parts. We provide genuine and aftermarket parts for all makes and models.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-primary transition-colors">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
              <Link to="/shop" className="hover:text-primary-foreground transition-colors">Shop All Parts</Link>
              <Link to="/about" className="hover:text-primary-foreground transition-colors">About Us</Link>
              <Link to="/contact" className="hover:text-primary-foreground transition-colors">Contact Us</Link>
              <Link to="/order-tracking" className="hover:text-primary-foreground transition-colors">Track Your Order</Link>
              <Link to="/cart" className="hover:text-primary-foreground transition-colors">Shopping Cart</Link>
            </div>
          </div>

          {/* Top Categories */}
          <div>
            <h4 className="font-semibold mb-4">Top Categories</h4>
            <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <Link key={cat.id} to={`/category/${cat.id}`} className="hover:text-primary-foreground transition-colors">{cat.name}</Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <div className="flex flex-col gap-3 text-sm text-primary-foreground/70">
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> +1 (555) 123-4567</div>
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> info@checksspares.com</div>
              <div className="flex items-start gap-2"><MapPin className="h-4 w-4 text-primary mt-0.5" /> 123 Auto Parts Street, Motor City, MC 12345</div>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-10 pt-6 text-center text-sm text-primary-foreground/50">
          <p>© 2024 Checks Spares. All rights reserved. | Privacy Policy | Terms of Service</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
