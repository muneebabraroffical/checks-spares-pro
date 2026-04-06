import { useState } from "react";
import { Search, Package, CheckCircle2, Truck, MapPin, Clock, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";

interface OrderData {
  id: string;
  order_number: string;
  status: string;
  total: number;
  shipping_name: string | null;
  shipping_address: string | null;
  shipping_city: string | null;
  shipping_state: string | null;
  tracking_number: string | null;
  payment_method: string | null;
  created_at: string;
  updated_at: string;
}

interface OrderItemData {
  id: string;
  product_name: string;
  quantity: number;
  price: number;
}

const statusSteps = [
  { key: "confirmed", label: "Order Confirmed", icon: CheckCircle2 },
  { key: "processing", label: "Processing", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: MapPin },
];

const OrderTracking = () => {
  const [searchNumber, setSearchNumber] = useState("");
  const [searchedNumber, setSearchedNumber] = useState("");
  const { user } = useAuth();

  // Fetch user's orders if logged in
  const { data: myOrders = [] } = useQuery({
    queryKey: ["my_orders", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as OrderData[];
    },
    enabled: !!user,
  });

  // Fetch searched order
  const { data: searchedOrder, isLoading: searching } = useQuery({
    queryKey: ["track_order", searchedNumber],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("order_number", searchedNumber)
        .single();
      if (error) return null;
      return data as OrderData;
    },
    enabled: !!searchedNumber,
  });

  // Fetch items for searched order
  const { data: searchedItems = [] } = useQuery({
    queryKey: ["track_order_items", searchedOrder?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("order_items")
        .select("*")
        .eq("order_id", searchedOrder!.id);
      if (error) throw error;
      return data as OrderItemData[];
    },
    enabled: !!searchedOrder?.id,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchNumber.trim()) setSearchedNumber(searchNumber.trim());
  };

  const getStatusIndex = (status: string) => statusSteps.findIndex(s => s.key === status);

  const renderOrderCard = (order: OrderData, items?: OrderItemData[]) => {
    const currentIdx = getStatusIndex(order.status);
    const isCancelled = order.status === "cancelled";

    return (
      <Card key={order.id} className="animate-fade-in">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="text-sm text-muted-foreground">Order Number</p>
              <p className="font-bold text-lg font-mono">{order.order_number}</p>
            </div>
            <Badge variant={isCancelled ? "destructive" : "default"} className="capitalize">
              {order.status}
            </Badge>
          </div>

          {/* Timeline */}
          {!isCancelled && (
            <div className="flex items-center justify-between relative">
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted" />
              <div className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-500"
                style={{ width: `${Math.max(0, currentIdx) / (statusSteps.length - 1) * 100}%` }} />
              {statusSteps.map((step, i) => {
                const done = i <= currentIdx;
                const Icon = step.icon;
                return (
                  <div key={step.key} className="relative z-10 flex flex-col items-center text-center" style={{ width: "25%" }}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className={`text-xs mt-2 font-medium ${done ? "" : "text-muted-foreground"}`}>{step.label}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <span className="text-muted-foreground">Total</span>
              <p className="font-bold text-primary">${Number(order.total).toFixed(2)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Payment</span>
              <p className="font-medium capitalize">{order.payment_method || "COD"}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Date</span>
              <p className="font-medium">{new Date(order.created_at).toLocaleDateString()}</p>
            </div>
            {order.tracking_number && (
              <div>
                <span className="text-muted-foreground">Tracking #</span>
                <p className="font-medium font-mono">{order.tracking_number}</p>
              </div>
            )}
          </div>

          {/* Items */}
          {items && items.length > 0 && (
            <div className="border-t pt-4">
              <p className="font-semibold text-sm mb-2">Items</p>
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm py-1">
                  <span>{item.product_name} × {item.quantity}</span>
                  <span className="font-medium">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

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
              <Input placeholder="e.g. CS-1234" value={searchNumber} onChange={e => setSearchNumber(e.target.value)} className="pl-9 h-12" />
            </div>
            <Button size="lg" className="h-12">Track</Button>
          </form>
        </div>
      </section>

      <section className="py-12 flex-1">
        <div className="container mx-auto px-4 max-w-2xl space-y-8">
          {/* Searched order result */}
          {searchedNumber && (
            <div>
              {searching ? (
                <div className="text-center py-8 text-muted-foreground">Searching...</div>
              ) : searchedOrder ? (
                renderOrderCard(searchedOrder, searchedItems)
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No order found with number "<strong>{searchedNumber}</strong>"</p>
                    <p className="text-xs mt-1">Please check the order number and try again</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* My orders (logged in users) */}
          {user && myOrders.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-primary" /> My Orders
              </h2>
              {myOrders.map(order => renderOrderCard(order))}
            </div>
          )}

          {/* Empty state */}
          {!searchedNumber && (!user || myOrders.length === 0) && (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>Enter your order number above to track your shipment</p>
              {!user && <p className="text-xs mt-2">Or <a href="/login" className="text-primary underline">login</a> to see all your orders</p>}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default OrderTracking;
