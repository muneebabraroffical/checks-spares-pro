import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { toast } from "sonner";

const Contact = () => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent! We'll get back to you soon.");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="bg-gradient-to-br from-primary/10 to-primary/5 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-3">Get In Touch</h1>
          <p className="text-muted-foreground max-w-md mx-auto">Have a question about a part? Need help with your order? We're here to help!</p>
        </div>
      </section>

      <section className="py-16 flex-1">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div className="space-y-6">
              {[
                { icon: Phone, title: "Phone", lines: ["+1 (555) 123-4567", "+1 (555) 987-6543"] },
                { icon: Mail, title: "Email", lines: ["info@checksspares.com", "support@checksspares.com"] },
                { icon: MapPin, title: "Address", lines: ["123 Auto Parts Street", "Motor City, MC 12345"] },
                { icon: Clock, title: "Working Hours", lines: ["Mon-Fri: 8:00 AM - 6:00 PM", "Sat: 9:00 AM - 4:00 PM", "Sun: Closed"] },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-4 bg-card border rounded-lg">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    {item.lines.map((line, j) => <p key={j} className="text-sm text-muted-foreground">{line}</p>)}
                  </div>
                </div>
              ))}
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-card border rounded-lg p-6 space-y-4">
                <h2 className="font-semibold text-lg mb-2">Send us a Message</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>First Name</Label><Input placeholder="John" required /></div>
                  <div className="space-y-2"><Label>Last Name</Label><Input placeholder="Doe" required /></div>
                </div>
                <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="john@example.com" required /></div>
                <div className="space-y-2"><Label>Phone (optional)</Label><Input type="tel" placeholder="+1 (555) 000-0000" /></div>
                <div className="space-y-2"><Label>Subject</Label><Input placeholder="Question about a part..." required /></div>
                <div className="space-y-2"><Label>Message</Label><Textarea placeholder="Tell us how we can help..." className="min-h-[120px]" required /></div>
                <Button type="submit" size="lg">Send Message</Button>
              </form>
            </div>
          </div>

          {/* Map placeholder */}
          <div className="mt-12 rounded-xl overflow-hidden bg-muted h-64 flex items-center justify-center border">
            <p className="text-muted-foreground">📍 Map - 123 Auto Parts Street, Motor City</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
