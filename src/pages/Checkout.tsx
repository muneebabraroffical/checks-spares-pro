import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, CreditCard, MapPin, Package, Wallet, Building2 } from "lucide-react";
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

const paymentMethods = [
  { value: "cod", label: "Cash on Delivery", desc: "Pay when you receive your order", icon: Wallet },
  { value: "bank", label: "Bank Transfer", desc: "Transfer to our bank account", icon: Building2 },
  { value: "paystack", label: "Pay with Card (Paystack)", desc: "Pay securely with credit/debit card", icon: CreditCard },
];

const ShippingForm = ({
  form, updateField, user, onNext,
}: {
  form: any; updateField: (f: string, v: string) => void; user: any; onNext: () => void;
}) => (
  <Card className="animate-fade-in">
    <CardHeader className="pb-4">
      <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
        <MapPin className="h-4 w-4 sm:h-5 sm:w-5" /> Shipping Details
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3 sm:space-y-4">
      {!user && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-xs sm:text-sm">
          <p className="text-muted-foreground">Ordering as guest. <a href="/login" className="text-primary font-medium hover:underline">Login</a> for order tracking.</p>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div><Label className="text-xs sm:text-sm">Full Name *</Label><Input value={form.fullName} onChange={e => updateField("fullName", e.target.value)} placeholder="John Doe" className="mt-1" /></div>
        <div><Label className="text-xs sm:text-sm">Phone Number *</Label><Input value={form.phone} onChange={e => updateField("phone", e.target.value)} placeholder="+92 300 1234567" className="mt-1" /></div>
      </div>
      {!user && (
        <div><Label className="text-xs sm:text-sm">Email Address *</Label><Input type="email" value={form.email} onChange={e => updateField("email", e.target.value)} placeholder="you@example.com" className="mt-1" /></div>
      )}
      <div><Label className="text-xs sm:text-sm">Street Address *</Label><Input value={form.address} onChange={e => updateField("address", e.target.value)} placeholder="123 Main Street" className="mt-1" /></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div><Label className="text-xs sm:text-sm">City *</Label><Input value={form.city} onChange={e => updateField("city", e.target.value)} placeholder="Lahore" className="mt-1" /></div>
        <div><Label className="text-xs sm:text-sm">State/Province</Label><Input value={form.state} onChange={e => updateField("state", e.target.value)} placeholder="Punjab" className="mt-1" /></div>
        <div><Label className="text-xs sm:text-sm">Zip Code</Label><Input value={form.zip} onChange={e => updateField("zip", e.target.value)} placeholder="54000" className="mt-1" /></div>
      </div>
      <Button className="w-full mt-4" size="lg" onClick={onNext}>Continue to Payment</Button>
    </CardContent>
  </Card>
);

const PaymentForm = ({
  form, updateField, onBack, onPlaceOrder, loading, total,
}: {
  form: any; updateField: (f: string, v: string) => void; onBack: () => void; onPlaceOrder: () => void; loading: boolean; total: number;
}) => (
  <Card className="animate-fade-in">
    <CardHeader className="pb-4">
      <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
        <CreditCard className="h-4 w-4 sm:h-5 sm:w-5" /> Payment Method
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4 sm:space-y-6">
      <RadioGroup value={form.paymentMethod} onValueChange={v => updateField("paymentMethod", v)}>
        {paymentMethods.map(opt => (
          <div key={opt.value} className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg cursor-pointer transition-colors ${
            form.paymentMethod === opt.value ? "border-primary bg-primary/5" : "hover:border-primary/50"
          }`}>
            <RadioGroupItem value={opt.value} id={opt.value} />
            <opt.icon className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground shrink-0" />
            <Label htmlFor={opt.value} className="cursor-pointer flex-1">
              <div className="font-medium text-sm sm:text-base">{opt.label}</div>
              <div className="text-xs sm:text-sm text-muted-foreground">{opt.desc}</div>
            </Label>
          </div>
        ))}
      </RadioGroup>

      {form.paymentMethod === "bank" && (
        <div className="p-3 sm:p-4 bg-muted rounded-lg animate-fade-in text-xs sm:text-sm space-y-1">
          <p className="font-medium">Bank Details:</p>
          <p>Bank: HBL (Habib Bank Limited)</p>
          <p>Account: Checks Spares Trading</p>
          <p>IBAN: PK00HABB0012345678901234</p>
          <p className="text-muted-foreground mt-2">Please use your order number as reference</p>
        </div>
      )}

      {form.paymentMethod === "paystack" && (
        <div className="p-3 sm:p-4 bg-primary/5 border border-primary/20 rounded-lg animate-fade-in text-xs sm:text-sm">
          <p className="text-muted-foreground">You'll be redirected to Paystack's secure payment page to complete your card payment.</p>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="text-sm">Back</Button>
        <Button className="flex-1 text-sm sm:text-base" size="lg" onClick={onPlaceOrder} disabled={loading}>
          {loading ? "Processing..." : `Place Order — $${total.toFixed(2)}`}
        </Button>
      </div>
    </CardContent>
  </Card>
);

const OrderConfirmation = ({ orderNumber, navigate }: { orderNumber: string; navigate: (p: string) => void }) => (
  <Card className="animate-fade-in text-center">
    <CardContent className="py-8 sm:py-12">
      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
        <Check className="h-8 w-8 sm:h-10 sm:w-10 text-success" />
      </div>
      <h2 className="text-xl sm:text-2xl font-bold mb-2">Order Confirmed!</h2>
      <p className="text-muted-foreground text-sm sm:text-base mb-3 sm:mb-4">
        Your order <span className="font-bold text-primary">{orderNumber}</span> has been placed successfully.
      </p>
      <p className="text-xs sm:text-sm text-muted-foreground mb-6 sm:mb-8">Save your order number for tracking.</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button variant="outline" onClick={() => navigate("/order-tracking")}>
          <Package className="h-4 w-4 mr-2" /> Track Order
        </Button>
        <Button onClick={() => navigate("/shop")}>Continue Shopping</Button>
      </div>
    </CardContent>
  </Card>
);

const OrderSummary = ({ items, totalPrice, shipping, tax, total }: {
  items: any[]; totalPrice: number; shipping: number; tax: number; total: number;
}) => (
  <Card className="lg:sticky lg:top-24">
    <CardHeader className="pb-3">
      <CardTitle className="text-base sm:text-lg">Order Summary</CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      {items.map(item => (
        <div key={item.id} className="flex gap-3">
          <img src={item.image} alt="" className="w-10 h-10 sm:w-12 sm:h-12 rounded object-cover" />
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-medium truncate">{item.name}</p>
            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
          </div>
          <span className="text-xs sm:text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      ))}
      <div className="border-t pt-3 space-y-2 text-xs sm:text-sm">
        <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${totalPrice.toFixed(2)}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>${tax.toFixed(2)}</span></div>
        <div className="flex justify-between font-bold text-sm sm:text-base border-t pt-2"><span>Total</span><span className="text-primary">${total.toFixed(2)}</span></div>
      </div>
    </CardContent>
  </Card>
);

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

  const validateShipping = () => {
    if (!form.fullName || !form.phone || !form.address || !form.city) {
      toast.error("Please fill all required fields"); return false;
    }
    if (!user && !form.email) {
      toast.error("Please provide your email address"); return false;
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateShipping()) return;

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
        status: form.paymentMethod === "paystack" ? "pending" : "confirmed",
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

      // If Paystack selected, initialize payment
      if (form.paymentMethod === "paystack") {
        const email = user?.email || form.email;
        const { data: paymentData, error: paymentErr } = await supabase.functions.invoke("initialize-payment", {
          body: {
            email,
            amount: total,
            order_id: orderNum,
            metadata: {
              customer_name: form.fullName,
              callback_url: `${window.location.origin}/order-tracking?order=${orderNum}`,
            },
          },
        });

        if (paymentErr || !paymentData?.authorization_url) {
          // Payment init failed — order still created as pending
          toast.error("Payment initialization failed. You can pay later via order tracking.");
          setOrderNumber(orderNum);
          clearCart();
          setStep(3);
          return;
        }

        // Redirect to Paystack payment page
        clearCart();
        window.location.href = paymentData.authorization_url;
        return;
      }

      // COD / Bank — go to confirmation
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
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 flex-1 max-w-4xl">
        {/* Steps */}
        <div className="flex items-center justify-center mb-6 sm:mb-10">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                step >= s.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>
                <s.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden xs:inline sm:inline">{s.label}</span>
              </div>
              {i < steps.length - 1 && <div className={`w-6 sm:w-12 h-0.5 mx-1 sm:mx-2 ${step > s.id ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
          <div className="lg:col-span-2 order-2 lg:order-1">
            {step === 1 && (
              <ShippingForm form={form} updateField={updateField} user={user} onNext={() => {
                if (validateShipping()) setStep(2);
              }} />
            )}
            {step === 2 && (
              <PaymentForm form={form} updateField={updateField} onBack={() => setStep(1)} onPlaceOrder={handlePlaceOrder} loading={loading} total={total} />
            )}
            {step === 3 && <OrderConfirmation orderNumber={orderNumber} navigate={navigate} />}
          </div>

          {step < 3 && (
            <div className="order-1 lg:order-2">
              <OrderSummary items={items} totalPrice={totalPrice} shipping={shipping} tax={tax} total={total} />
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Checkout;
