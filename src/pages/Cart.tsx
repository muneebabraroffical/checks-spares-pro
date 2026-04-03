import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

const Cart = () => {
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart();
  const shipping = totalPrice >= 99 ? 0 : 9.99;
  const tax = totalPrice * 0.08;
  const total = totalPrice + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Your Cart is Empty</h1>
            <p className="text-muted-foreground mb-6">Looks like you haven't added any parts yet.</p>
            <Button asChild><Link to="/shop">Start Shopping</Link></Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="container mx-auto px-4 py-8 flex-1">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Shopping Cart ({items.length})</h1>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { clearCart(); toast.info("Cart cleared"); }}>
            <Trash2 className="h-4 w-4 mr-1" /> Clear All
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div key={item.id} className="flex gap-4 p-4 bg-card border rounded-lg">
                <img src={item.image} alt={item.name} className="w-24 h-24 rounded-md object-cover" />
                <div className="flex-1">
                  <Link to={`/product/${item.id}`} className="font-semibold hover:text-primary transition-colors">{item.name}</Link>
                  <p className="text-sm text-muted-foreground capitalize">{item.category.replace(/-/g, " ")}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border rounded-md">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => { removeItem(item.id); toast.info(`${item.name} removed`); }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <Button variant="outline" asChild>
              <Link to="/shop"><ArrowLeft className="h-4 w-4 mr-1" /> Continue Shopping</Link>
            </Button>
          </div>

          {/* Summary */}
          <div className="bg-card border rounded-lg p-6 h-fit sticky top-24">
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${totalPrice.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? <span className="text-success font-medium">FREE</span> : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Tax (est.)</span><span>${tax.toFixed(2)}</span></div>
              <div className="border-t pt-3 flex justify-between font-bold text-base">
                <span>Total</span><span className="text-primary">${total.toFixed(2)}</span>
              </div>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-muted-foreground mt-3">Add ${(99 - totalPrice).toFixed(2)} more for free shipping</p>
            )}
            <div className="mt-4 flex gap-2">
              <Input placeholder="Coupon code" className="h-9" />
              <Button variant="outline" size="sm">Apply</Button>
            </div>
            <Button className="w-full mt-4" size="lg" onClick={() => toast.success("Checkout feature coming soon!")}>
              Proceed to Checkout
            </Button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Cart;
