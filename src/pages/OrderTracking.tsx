import { useState } from "react";
import { Search, Package, CheckCircle2, Truck, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const DEMO_ORDER = {
  id: "CS-2024-0847",
  status: "shipped",
  items: [
    { name: "Premium Brake Pad Set", qty: 2, price: 49.99 },
    { name: "LED Headlight Kit H11", qty: 1, price: 89.99 },
  ],
  timeline: [
    { status: "confirmed", label: "Order Confirmed", date: "Jan 15, 2024 10:30 AM", done: true },
    { status: "processing", label: "Processing", date: "Jan 15, 2024 2:00 PM", done: true },
    { status: "shipped", label: "Shipped", date: "Jan 16, 2024 9:15 AM", done: true },
    { status: "delivered", label: "Delivered", date: "Expected Jan 18, 2024", done: false },
  ],
};

const OrderTracking = () => {
  const [orderNumber, setOrderNumber] = useState("");
  const [showOrder, setShowOrder] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowOrder(true);
  };

  const statusIcons = { confirmed: CheckCircle2, processing: Package, shipped: Truck, delivered: MapPin };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="bg-gradient-to-br from-primary/10 to-primary/5 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-3">Track Your Order</h1>
          <p className="text-muted-foreground mb-8">Enter your order number to see the latest status</p>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="e.g. CS-2024-0847" value={orderNumber} onChange={e => setOrderNumber(e.target.value)} className="pl-9 h-12" />
            </div>
            <Button size="lg" className="h-12">Track</Button>
          </form>
        </div>
      </section>

      <section className="py-12 flex-1">
        <div className="container mx-auto px-4 max-w-2xl">
          {showOrder ? (
            <div className="animate-fade-in-up space-y-8">
              <div className="bg-card border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Order Number</p>
                    <p className="font-bold text-lg">{DEMO_ORDER.id}</p>
                  </div>
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium capitalize">{DEMO_ORDER.status}</span>
                </div>

                {/* Timeline */}
                <div className="space-y-0">
                  {DEMO_ORDER.timeline.map((step, i) => {
                    const Icon = statusIcons[step.status as keyof typeof statusIcons];
                    return (
                      <div key={i} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          {i < DEMO_ORDER.timeline.length - 1 && (
                            <div className={`w-0.5 h-10 ${step.done ? "bg-primary" : "bg-muted"}`} />
                          )}
                        </div>
                        <div className="pb-6">
                          <p className={`font-medium ${step.done ? "" : "text-muted-foreground"}`}>{step.label}</p>
                          <p className="text-sm text-muted-foreground">{step.date}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-card border rounded-lg p-6">
                <h3 className="font-semibold mb-4">Order Items</h3>
                <div className="space-y-3">
                  {DEMO_ORDER.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{item.name} × {item.qty}</span>
                      <span className="font-medium">${(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="border-t pt-3 flex justify-between font-bold">
                    <span>Total</span>
                    <span className="text-primary">${DEMO_ORDER.items.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>Enter your order number above to track your shipment</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default OrderTracking;
