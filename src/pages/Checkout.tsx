import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, CreditCard, MapPin, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const steps = [
  { id: 1, label: "Shipping", icon: MapPin },
  { id: 2, label: "Payment", icon: CreditCard },
  { id: 3, label: "Confirmation", icon: Check },
];

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const shipping = totalPrice >= 99 ? 0 : 9.99;
  const tax = totalPrice * 0.08;
  const total = totalPrice + shipping + tax;

  const [form, setForm] = useState({
    fullName: "", phone: "", email: "", address: "", city: "", state: "", zip: "", paymentMethod: "cod",
  });

  const updateField = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  if (items.length === 0 && step !== 3) {
    navigate("/cart");
    return null;
  }

  const handlePlaceOrder = async () => {
    if (!form.fullName || !form.phone || !form.address || !form.city) {
      toast.error("Please fill all required fields"); return;
    }
    // Guest requires email
    if (!user && !form.email) {
      toast.error("Please provide your email address"); return;
    }

    setLoading(true);
    try {
      const orderNum = "CS-" + String(Math.floor(1000 + Math.random() * 9000));

      const orderPayload: any = {
        order_number: orderNum,
        total,
        shipping_name: form.fullName,
        shipping_address: form.address,
        shipping_city: form.city,
        shipping_state: form.state,
        shipping_zip: form.zip,
        shipping_phone: form.phone,
        payment_method: form.paymentMethod,
        status: "confirmed",
      };

      if (user) {
        orderPayload.user_id = user.id;
      } else {
        orderPayload.guest_email = form.email;
        orderPayload.guest_name = form.fullName;
      }

      const { data: order, error: orderErr } = await supabase.from("orders").insert(orderPayload).select().single();
      if (orderErr) throw orderErr;

      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity,
        price: item.price,
      }));

      const { error: itemsErr } = await supabase.from("order_items").insert(orderItems);
      if (itemsErr) throw itemsErr;

      setOrderNumber(orderNum);
      clearCart();
      setStep(3);
      toast.success("Order placed successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="container mx-auto px-4 py-8 flex-1 max-w-4xl">
        {/* Steps */}
        <div className="flex items-center justify-center mb-10">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                step >= s.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>
                <s.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{s.label}</span>
              </div>
              {i < steps.length - 1 && <div className={`w-12 h-0.5 mx-2 ${step > s.id ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <Card className="animate-fade-in">
                <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5" /> Shipping Details</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {!user && (
                    <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-sm">
                      <p className="text-muted-foreground">Ordering as guest. <button onClick={() => navigate("/login")} className="text-primary font-medium hover:underline">Login</button> for order tracking.</p>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name *</Label>
                      <Input value={form.fullName} onChange={e => updateField("fullName", e.target.value)} placeholder="John Doe" />
                    </div>
                    <div>
                      <Label>Phone Number *</Label>
                      <Input value={form.phone} onChange={e => updateField("phone", e.target.value)} placeholder="+92 300 1234567" />
                    </div>
                  </div>
                  {!user && (
                    <div>
                      <Label>Email Address *</Label>
                      <Input type="email" value={form.email} onChange={e => updateField("email", e.target.value)} placeholder="you@example.com" />
                    </div>
                  )}
                  <div>
                    <Label>Street Address *</Label>
                    <Input value={form.address} onChange={e => updateField("address", e.target.value)} placeholder="123 Main Street" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div><Label>City *</Label><Input value={form.city} onChange={e => updateField("city", e.target.value)} placeholder="Lahore" /></div>
                    <div><Label>State/Province</Label><Input value={form.state} onChange={e => updateField("state", e.target.value)} placeholder="Punjab" /></div>
                    <div><Label>Zip Code</Label><Input value={form.zip} onChange={e => updateField("zip", e.target.value)} placeholder="54000" /></div>
                  </div>
                  <Button className="w-full mt-4" size="lg" onClick={() => {
                    if (!form.fullName || !form.phone || !form.address || !form.city) { toast.error("Please fill all required fields"); return; }
                    if (!user && !form.email) { toast.error("Please provide your email"); return; }
                    setStep(2);
                  }}>
                    Continue to Payment
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <Card className="animate-fade-in">
                <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Payment Method</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                  <RadioGroup value={form.paymentMethod} onValueChange={v => updateField("paymentMethod", v)}>
                    {[
                      { value: "cod", label: "Cash on Delivery", desc: "Pay when you receive your order" },
                      { value: "bank", label: "Bank Transfer", desc: "Transfer to our bank account" },
                      { value: "card", label: "Credit/Debit Card", desc: "Pay securely with your card" },
                    ].map(opt => (
                      <div key={opt.value} className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${
                        form.paymentMethod === opt.value ? "border-primary bg-primary/5" : "hover:border-primary/50"
                      }`}>
                        <RadioGroupItem value={opt.value} id={opt.value} />
                        <Label htmlFor={opt.value} className="cursor-pointer flex-1">
                          <div className="font-medium">{opt.label}</div>
                          <div className="text-sm text-muted-foreground">{opt.desc}</div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>

                  {form.paymentMethod === "card" && (
                    <div className="space-y-4 p-4 bg-muted rounded-lg animate-fade-in">
                      <div><Label>Card Number</Label><Input placeholder="4242 4242 4242 4242" /></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><Label>Expiry</Label><Input placeholder="MM/YY" /></div>
                        <div><Label>CVV</Label><Input placeholder="123" /></div>
                      </div>
                    </div>
                  )}

                  {form.paymentMethod === "bank" && (
                    <div className="p-4 bg-muted rounded-lg animate-fade-in text-sm space-y-1">
                      <p className="font-medium">Bank Details:</p>
                      <p>Bank: HBL (Habib Bank Limited)</p>
                      <p>Account: Checks Spares Trading</p>
                      <p>IBAN: PK00HABB0012345678901234</p>
                      <p className="text-muted-foreground mt-2">Please use your order number as reference</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                    <Button className="flex-1" size="lg" onClick={handlePlaceOrder} disabled={loading}>
                      {loading ? "Placing Order..." : `Place Order — $${total.toFixed(2)}`}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <Card className="animate-fade-in text-center">
                <CardContent className="py-12">
                  <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check className="h-10 w-10 text-success" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Order Confirmed!</h2>
                  <p className="text-muted-foreground mb-4">Your order <span className="font-bold text-primary">{orderNumber}</span> has been placed successfully.</p>
                  <p className="text-sm text-muted-foreground mb-8">We'll send you updates about your order. Save your order number for tracking.</p>
                  <div className="flex gap-3 justify-center">
                    <Button variant="outline" onClick={() => navigate("/order-tracking")}>
                      <Package className="h-4 w-4 mr-2" /> Track Order
                    </Button>
                    <Button onClick={() => navigate("/shop")}>Continue Shopping</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {step < 3 && (
            <div>
              <Card className="sticky top-24">
                <CardHeader><CardTitle className="text-lg">Order Summary</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {items.map(item => (
                    <div key={item.id} className="flex gap-3">
                      <img src={item.image} alt="" className="w-12 h-12 rounded object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="border-t pt-3 space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${totalPrice.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>${tax.toFixed(2)}</span></div>
                    <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total</span><span className="text-primary">${total.toFixed(2)}</span></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Checkout;
