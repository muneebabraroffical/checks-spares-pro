import { useState, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShoppingCart, FolderOpen, Settings, Plus, Search, Edit, Trash2,
  DollarSign, Eye, LogOut, Upload, Clock, CheckCircle2,
  Truck, XCircle, Image as ImageIcon, X, AlertTriangle, Users, Globe, TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useProducts, useCategories, type Product } from "@/hooks/useProducts";
import { useOrders, type Order } from "@/hooks/useOrders";
import { useSiteSettings, useUpdateSiteSetting } from "@/hooks/useSiteSettings";
import { useImageUpload } from "@/hooks/useImageUpload";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import UserManagement from "@/components/admin/UserManagement";
import ProfitDashboard from "@/components/admin/ProfitDashboard";

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  confirmed: { label: "Confirmed", color: "bg-warning/10 text-warning border-warning/20", icon: Clock },
  processing: { label: "Processing", color: "bg-primary/10 text-primary border-primary/20", icon: Package },
  shipped: { label: "Shipped", color: "bg-blue-500/10 text-blue-600 border-blue-500/20", icon: Truck },
  delivered: { label: "Delivered", color: "bg-success/10 text-success border-success/20", icon: CheckCircle2 },
  cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle },
};

const emptyProduct = {
  name: "", slug: "", description: "", price: 0, original_price: null as number | null,
  image_url: "", category_id: "", brand: "", rating: 0, review_count: 0, in_stock: true, featured: false,
  additional_images: [] as string[],
};

const Admin = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [productDialog, setProductDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<typeof emptyProduct & { id?: string }>(emptyProduct);
  const [searchQuery, setSearchQuery] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [orderDetailId, setOrderDetailId] = useState<string | null>(null);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const updateSetting = useUpdateSiteSetting();
  const { uploadImage, uploading } = useImageUpload();
  const mainImageRef = useRef<HTMLInputElement>(null);
  const additionalImageRef = useRef<HTMLInputElement>(null);
  const heroBgRef = useRef<HTMLInputElement>(null);

  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: orders = [], isLoading: ordersLoading } = useOrders();
  const { data: settings = {} } = useSiteSettings();

  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});
  const currentSettings = { ...settings, ...settingsForm };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "profit", label: "Profit & Revenue", icon: TrendingUp },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "categories", label: "Categories", icon: FolderOpen },
    { id: "users", label: "Users & Roles", icon: Users },
    { id: "settings", label: "Site Settings", icon: Settings },
  ];

  // Stats
  const totalRevenue = useMemo(() => orders.reduce((s, o) => s + Number(o.total), 0), [orders]);
  const pendingOrders = useMemo(() => orders.filter(o => o.status === "confirmed" || o.status === "processing").length, [orders]);
  const outOfStock = useMemo(() => products.filter(p => !p.in_stock).length, [products]);
  const todayOrders = useMemo(() => {
    const today = new Date().toDateString();
    return orders.filter(o => new Date(o.created_at).toDateString() === today).length;
  }, [orders]);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = !orderSearch ||
        o.order_number.toLowerCase().includes(orderSearch.toLowerCase()) ||
        (o.shipping_name && o.shipping_name.toLowerCase().includes(orderSearch.toLowerCase())) ||
        (o.guest_email && o.guest_email.toLowerCase().includes(orderSearch.toLowerCase()));
      const matchStatus = orderStatusFilter === "all" || o.status === orderStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const openAddProduct = () => { setEditingProduct({ ...emptyProduct }); setProductDialog(true); };

  const openEditProduct = (product: Product) => {
    setEditingProduct({
      id: product.id, name: product.name, slug: product.slug,
      description: product.description || "", price: Number(product.price),
      original_price: product.original_price ? Number(product.original_price) : null,
      image_url: product.image_url || "", category_id: product.category_id || "",
      brand: product.brand || "", rating: Number(product.rating),
      review_count: product.review_count, in_stock: product.in_stock,
      featured: product.featured, additional_images: [],
    });
    supabase.from("product_images").select("image_url").eq("product_id", product.id).order("sort_order")
      .then(({ data }) => {
        if (data) setEditingProduct(prev => ({ ...prev, additional_images: data.map(d => d.image_url) }));
      });
    setProductDialog(true);
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file);
    if (url) updateField("image_url", url);
  };

  const handleAdditionalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const url = await uploadImage(file);
      if (url) {
        setEditingProduct(prev => ({ ...prev, additional_images: [...prev.additional_images, url] }));
      }
    }
  };

  const handleHeroBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file, "hero");
    if (url) setSettingsForm(prev => ({ ...prev, hero_bg_image: url }));
  };

  const handleSaveProduct = async () => {
    if (!editingProduct.name || !editingProduct.price) { toast.error("Name and price are required"); return; }
    const slug = editingProduct.slug || editingProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const payload = {
      name: editingProduct.name, slug,
      description: editingProduct.description || null, price: editingProduct.price,
      original_price: editingProduct.original_price || null,
      image_url: editingProduct.image_url || null, category_id: editingProduct.category_id || null,
      brand: editingProduct.brand || null, rating: editingProduct.rating,
      review_count: editingProduct.review_count, in_stock: editingProduct.in_stock,
      featured: editingProduct.featured,
    };

    try {
      let productId = editingProduct.id;
      if (editingProduct.id) {
        const { error } = await supabase.from("products").update(payload).eq("id", editingProduct.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("products").insert(payload).select("id").single();
        if (error) throw error;
        productId = data.id;
      }

      if (productId && editingProduct.additional_images.length > 0) {
        await supabase.from("product_images").delete().eq("product_id", productId);
        const images = editingProduct.additional_images.map((url, i) => ({
          product_id: productId!, image_url: url, sort_order: i, is_primary: i === 0,
        }));
        await supabase.from("product_images").insert(images);
      }

      toast.success(editingProduct.id ? "Product updated!" : "Product added!");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setProductDialog(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to save product");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
      toast.success("Product deleted");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (err: any) { toast.error(err.message || "Failed to delete"); }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
      if (error) throw error;
      toast.success(`Order status updated to ${status}`);
      queryClient.invalidateQueries({ queryKey: ["admin_orders"] });
    } catch (err: any) { toast.error(err.message); }
  };

  const handleUpdateTracking = async (orderId: string, tracking: string) => {
    try {
      const { error } = await supabase.from("orders").update({ tracking_number: tracking }).eq("id", orderId);
      if (error) throw error;
      toast.success("Tracking number updated");
      queryClient.invalidateQueries({ queryKey: ["admin_orders"] });
    } catch (err: any) { toast.error(err.message); }
  };

  const handleSaveSettings = async () => {
    try {
      for (const [key, value] of Object.entries(settingsForm)) {
        // Upsert: try update first, if no rows matched then insert
        const { data } = await supabase.from("site_settings").update({ value }).eq("key", key).select();
        if (!data || data.length === 0) {
          await supabase.from("site_settings").insert({ key, value });
        }
      }
      setSettingsForm({});
      queryClient.invalidateQueries({ queryKey: ["site_settings"] });
      toast.success("Settings saved!");
    } catch (err: any) { toast.error(err.message); }
  };

  const updateField = (field: string, value: any) => setEditingProduct(prev => ({ ...prev, [field]: value }));

  const removeImage = (index: number) => {
    setEditingProduct(prev => ({ ...prev, additional_images: prev.additional_images.filter((_, i) => i !== index) }));
  };

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r shrink-0 hidden lg:flex flex-col">
        <div className="p-4 border-b">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground text-sm font-black">CS</div>
            Admin Panel
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id ? "bg-primary text-primary-foreground" : "hover:bg-accent text-muted-foreground hover:text-foreground"
              }`}>
              <item.icon className="h-4 w-4" /> {item.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t space-y-1">
          <Button variant="ghost" className="w-full justify-start gap-3 text-sm" onClick={() => navigate("/")}>
            <Eye className="h-4 w-4" /> View Store
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-sm text-destructive" onClick={signOut}>
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="lg:hidden flex items-center gap-1 p-2 bg-card border-b overflow-x-auto">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}>
              <item.icon className="h-3.5 w-3.5" /> {item.label}
            </button>
          ))}
        </div>

        <header className="bg-card border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h1 className="text-xl font-bold capitalize">{activeTab === "settings" ? "Site Settings" : activeTab}</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">{user?.email}</span>
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold">
              {user?.email?.[0]?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* ═══════ DASHBOARD ═══════ */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: "Total Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, change: `${orders.length} orders total` },
                  { title: "Today's Orders", value: todayOrders.toString(), icon: ShoppingCart, change: `${pendingOrders} pending` },
                  { title: "Products", value: products.length.toString(), icon: Package, change: `${outOfStock} out of stock` },
                  { title: "Pending Orders", value: pendingOrders.toString(), icon: Clock, change: "Needs attention" },
                ].map((stat, i) => (
                  <Card key={i} className="hover-lift">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-muted-foreground">{stat.title}</span>
                        <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                          <stat.icon className="h-4 w-4 text-primary" />
                        </div>
                      </div>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader><CardTitle className="text-lg">Recent Orders</CardTitle></CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order #</TableHead><TableHead>Customer</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.slice(0, 5).map(order => {
                        const sc = statusConfig[order.status] || statusConfig.confirmed;
                        return (
                          <TableRow key={order.id} className="cursor-pointer hover:bg-accent/50"
                            onClick={() => { setActiveTab("orders"); setOrderDetailId(order.id); }}>
                            <TableCell className="font-mono font-medium text-sm">{order.order_number}</TableCell>
                            <TableCell className="text-sm">{order.shipping_name || order.guest_name || "Guest"}</TableCell>
                            <TableCell className="font-medium">${Number(order.total).toFixed(2)}</TableCell>
                            <TableCell><Badge variant="outline" className={`${sc.color} text-[10px]`}>{sc.label}</Badge></TableCell>
                            <TableCell className="text-sm text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</TableCell>
                          </TableRow>
                        );
                      })}
                      {orders.length === 0 && (
                        <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No orders yet</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {outOfStock > 0 && (
                <Card className="border-warning/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-5 w-5 text-warning" />
                      <div>
                        <p className="font-medium">{outOfStock} product(s) out of stock</p>
                        <p className="text-sm text-muted-foreground">Update stock status in the Products tab</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* ═══════ PROFIT & REVENUE ═══════ */}
          {activeTab === "profit" && (
            <div className="animate-fade-in">
              <ProfitDashboard orders={orders} />
            </div>
          )}

          {/* ═══════ USERS & ROLES ═══════ */}
          {activeTab === "users" && <UserManagement />}


          {activeTab === "products" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search products..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-xs">{products.length} total</Badge>
                  <Badge variant="outline" className="text-xs text-warning">{outOfStock} out of stock</Badge>
                  <Button onClick={openAddProduct}><Plus className="h-4 w-4 mr-1" /> Add Product</Button>
                </div>
              </div>
              <Card>
                <CardContent className="p-0">
                  {productsLoading ? (
                    <div className="p-8 text-center text-muted-foreground">Loading...</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead>
                            <TableHead>Brand</TableHead><TableHead>Stock</TableHead><TableHead>Featured</TableHead><TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredProducts.map(product => (
                            <TableRow key={product.id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  {product.image_url ? (
                                    <img src={product.image_url} alt="" className="w-10 h-10 rounded object-cover" />
                                  ) : (
                                    <div className="w-10 h-10 rounded bg-muted flex items-center justify-center"><ImageIcon className="h-4 w-4 text-muted-foreground" /></div>
                                  )}
                                  <span className="font-medium text-sm max-w-[200px] truncate">{product.name}</span>
                                </div>
                              </TableCell>
                              <TableCell className="text-sm">{product.categories?.name || "—"}</TableCell>
                              <TableCell>
                                <span className="font-medium">${Number(product.price).toFixed(2)}</span>
                                {product.original_price && <span className="text-xs text-muted-foreground line-through ml-1">${Number(product.original_price).toFixed(2)}</span>}
                              </TableCell>
                              <TableCell className="text-sm">{product.brand || "—"}</TableCell>
                              <TableCell>
                                <Badge variant={product.in_stock ? "default" : "destructive"} className="text-[10px]">
                                  {product.in_stock ? "In Stock" : "Out"}
                                </Badge>
                              </TableCell>
                              <TableCell>{product.featured && <Badge variant="secondary" className="text-[10px]">Featured</Badge>}</TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditProduct(product)}><Edit className="h-4 w-4" /></Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteProduct(product.id)}><Trash2 className="h-4 w-4" /></Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                          {filteredProducts.length === 0 && (
                            <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No products found</TableCell></TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* ═══════ ORDERS ═══════ */}
          {activeTab === "orders" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search order # or customer..." className="pl-9" value={orderSearch} onChange={e => setOrderSearch(e.target.value)} />
                </div>
                <div className="flex gap-2 flex-wrap">
                  {["all", "confirmed", "processing", "shipped", "delivered", "cancelled"].map(s => (
                    <Button key={s} size="sm" variant={orderStatusFilter === s ? "default" : "outline"}
                      onClick={() => setOrderStatusFilter(s)} className="text-xs capitalize">
                      {s === "all" ? "All" : s} {s !== "all" && `(${orders.filter(o => o.status === s).length})`}
                    </Button>
                  ))}
                </div>
              </div>
              {ordersLoading ? (
                <Card><CardContent className="p-8 text-center text-muted-foreground">Loading...</CardContent></Card>
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Order #</TableHead><TableHead>Customer</TableHead><TableHead>Total</TableHead>
                            <TableHead>Payment</TableHead><TableHead>Status</TableHead><TableHead>Tracking</TableHead><TableHead>Date</TableHead><TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredOrders.map(order => {
                            const sc = statusConfig[order.status] || statusConfig.confirmed;
                            return (
                              <TableRow key={order.id}>
                                <TableCell className="font-mono font-medium text-sm">{order.order_number}</TableCell>
                                <TableCell>
                                  <div>
                                    <p className="text-sm font-medium">{order.shipping_name || order.guest_name || "Guest"}</p>
                                    <p className="text-xs text-muted-foreground">{order.shipping_phone || order.guest_email || ""}</p>
                                  </div>
                                </TableCell>
                                <TableCell className="font-medium">${Number(order.total).toFixed(2)}</TableCell>
                                <TableCell className="text-sm capitalize">{order.payment_method || "cod"}</TableCell>
                                <TableCell>
                                  <Select value={order.status} onValueChange={v => handleUpdateOrderStatus(order.id, v)}>
                                    <SelectTrigger className="h-8 w-32">
                                      <Badge variant="outline" className={`${sc.color} text-[10px]`}>{sc.label}</Badge>
                                    </SelectTrigger>
                                    <SelectContent>
                                      {Object.entries(statusConfig).map(([key, cfg]) => (
                                        <SelectItem key={key} value={key}>{cfg.label}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </TableCell>
                                <TableCell>
                                  <Input className="h-8 w-28 text-xs" placeholder="Add tracking" defaultValue={order.tracking_number || ""}
                                    onBlur={e => {
                                      if (e.target.value !== (order.tracking_number || "")) handleUpdateTracking(order.id, e.target.value);
                                    }} />
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                  {new Date(order.created_at).toLocaleDateString()}<br />
                                  {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </TableCell>
                                <TableCell>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setOrderDetailId(order.id)}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                          {filteredOrders.length === 0 && (
                            <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No orders found</TableCell></TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* ═══════ CATEGORIES ═══════ */}
          {activeTab === "categories" && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(cat => {
                  const catProducts = products.filter(p => p.category_id === cat.id);
                  const inStock = catProducts.filter(p => p.in_stock).length;
                  return (
                    <Card key={cat.id} className="hover-lift">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{cat.name}</h3>
                          <Badge variant="secondary" className="text-xs">{catProducts.length} items</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">{cat.description}</p>
                        <div className="flex gap-2 text-xs">
                          <span className="text-success">{inStock} in stock</span>
                          <span className="text-muted-foreground">•</span>
                          <span className="text-destructive">{catProducts.length - inStock} out</span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* ═══════ SITE SETTINGS ═══════ */}
          {activeTab === "settings" && (
            <div className="space-y-6 animate-fade-in max-w-2xl">
              {/* Banner */}
              <Card>
                <CardHeader>
                  <CardTitle>Homepage Banner</CardTitle>
                  <CardDescription>Promotional banner at the top of your website</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Banner Text</Label>
                    <Input value={currentSettings.banner_text || ""} onChange={e => setSettingsForm(prev => ({ ...prev, banner_text: e.target.value }))} placeholder="Enter promotional text..." />
                    <p className="text-xs text-muted-foreground mt-1">Leave empty to hide</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={currentSettings.banner_enabled === "true"} onCheckedChange={v => setSettingsForm(prev => ({ ...prev, banner_enabled: v ? "true" : "false" }))} />
                    <Label>Show Banner</Label>
                  </div>
                </CardContent>
              </Card>

              {/* Hero Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Hero Section</CardTitle>
                  <CardDescription>Main homepage hero section content & background</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Badge Text</Label>
                    <Input value={currentSettings.hero_badge || ""} onChange={e => setSettingsForm(prev => ({ ...prev, hero_badge: e.target.value }))} placeholder="#1 Auto Spare Parts Store" />
                  </div>
                  <div>
                    <Label>Hero Title</Label>
                    <Input value={currentSettings.hero_title || ""} onChange={e => setSettingsForm(prev => ({ ...prev, hero_title: e.target.value }))} placeholder="Find The Right Spare Parts..." />
                  </div>
                  <div>
                    <Label>Hero Subtitle</Label>
                    <Textarea value={currentSettings.hero_subtitle || ""} onChange={e => setSettingsForm(prev => ({ ...prev, hero_subtitle: e.target.value }))} rows={2} />
                  </div>
                  <div>
                    <Label>Hero Background Image</Label>
                    <div className="flex gap-2 mt-1">
                      <Input value={currentSettings.hero_bg_image || ""} onChange={e => setSettingsForm(prev => ({ ...prev, hero_bg_image: e.target.value }))} placeholder="Image URL..." className="flex-1" />
                      <input type="file" accept="image/*" ref={heroBgRef} className="hidden" onChange={handleHeroBgUpload} />
                      <Button type="button" variant="outline" size="sm" onClick={() => heroBgRef.current?.click()} disabled={uploading}>
                        <Upload className="h-4 w-4 mr-1" /> {uploading ? "..." : "Upload"}
                      </Button>
                    </div>
                    {(currentSettings.hero_bg_image) && (
                      <img src={currentSettings.hero_bg_image} alt="Hero BG" className="w-full h-24 rounded object-cover mt-2 border" />
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Feature Texts */}
              <Card>
                <CardHeader>
                  <CardTitle>Feature Badges</CardTitle>
                  <CardDescription>Text shown under the hero search (Free Shipping, Warranty, etc.)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Feature 1</Label><Input value={currentSettings.feature_text_1 || ""} onChange={e => setSettingsForm(prev => ({ ...prev, feature_text_1: e.target.value }))} placeholder="Free Shipping $99+" /></div>
                  <div><Label>Feature 2</Label><Input value={currentSettings.feature_text_2 || ""} onChange={e => setSettingsForm(prev => ({ ...prev, feature_text_2: e.target.value }))} placeholder="Warranty Covered" /></div>
                  <div><Label>Feature 3</Label><Input value={currentSettings.feature_text_3 || ""} onChange={e => setSettingsForm(prev => ({ ...prev, feature_text_3: e.target.value }))} placeholder="Same Day Dispatch" /></div>
                </CardContent>
              </Card>

              {/* Social Media */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> Social Media Links</CardTitle>
                  <CardDescription>Update your social media profile URLs</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Facebook</Label><Input value={currentSettings.social_facebook || ""} onChange={e => setSettingsForm(prev => ({ ...prev, social_facebook: e.target.value }))} placeholder="https://facebook.com/..." /></div>
                  <div><Label>Twitter / X</Label><Input value={currentSettings.social_twitter || ""} onChange={e => setSettingsForm(prev => ({ ...prev, social_twitter: e.target.value }))} placeholder="https://twitter.com/..." /></div>
                  <div><Label>Instagram</Label><Input value={currentSettings.social_instagram || ""} onChange={e => setSettingsForm(prev => ({ ...prev, social_instagram: e.target.value }))} placeholder="https://instagram.com/..." /></div>
                  <div><Label>YouTube</Label><Input value={currentSettings.social_youtube || ""} onChange={e => setSettingsForm(prev => ({ ...prev, social_youtube: e.target.value }))} placeholder="https://youtube.com/..." /></div>
                </CardContent>
              </Card>

              {/* Contact Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>Shown in footer and contact page</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Phone</Label><Input value={currentSettings.contact_phone || ""} onChange={e => setSettingsForm(prev => ({ ...prev, contact_phone: e.target.value }))} /></div>
                  <div><Label>Email</Label><Input value={currentSettings.contact_email || ""} onChange={e => setSettingsForm(prev => ({ ...prev, contact_email: e.target.value }))} /></div>
                  <div><Label>Address</Label><Textarea value={currentSettings.contact_address || ""} onChange={e => setSettingsForm(prev => ({ ...prev, contact_address: e.target.value }))} rows={2} /></div>
                </CardContent>
              </Card>

              <Button onClick={handleSaveSettings} size="lg" className="w-full" disabled={Object.keys(settingsForm).length === 0}>
                Save All Settings
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* ═══════ PRODUCT DIALOG ═══════ */}
      <Dialog open={productDialog} onOpenChange={setProductDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct.id ? "Edit Product" : "Add New Product"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label>Product Name *</Label><Input value={editingProduct.name} onChange={e => updateField("name", e.target.value)} placeholder="Brake Pad Set" /></div>
              <div><Label>Slug</Label><Input value={editingProduct.slug} onChange={e => updateField("slug", e.target.value)} placeholder="auto-generated" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label>Brand</Label><Input value={editingProduct.brand} onChange={e => updateField("brand", e.target.value)} placeholder="Bosch" /></div>
              <div>
                <Label>Category</Label>
                <Select value={editingProduct.category_id} onValueChange={v => updateField("category_id", v)}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Description</Label><Textarea value={editingProduct.description} onChange={e => updateField("description", e.target.value)} rows={3} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><Label>Price ($) *</Label><Input type="number" step="0.01" value={editingProduct.price || ""} onChange={e => updateField("price", +e.target.value)} /></div>
              <div><Label>Original Price ($)</Label><Input type="number" step="0.01" value={editingProduct.original_price || ""} onChange={e => updateField("original_price", e.target.value ? +e.target.value : null)} /></div>
              <div><Label>Rating (0-5)</Label><Input type="number" step="0.1" min="0" max="5" value={editingProduct.rating} onChange={e => updateField("rating", +e.target.value)} /></div>
            </div>

            {/* Main Image - Direct Upload */}
            <div>
              <Label>Main Image</Label>
              <div className="flex gap-2 mt-1">
                <input type="file" accept="image/*" ref={mainImageRef} className="hidden" onChange={handleMainImageUpload} />
                <Button type="button" variant="outline" className="flex-1" onClick={() => mainImageRef.current?.click()} disabled={uploading}>
                  <Upload className="h-4 w-4 mr-2" /> {uploading ? "Uploading..." : "Upload from PC"}
                </Button>
              </div>
              {editingProduct.image_url && (
                <div className="relative inline-block mt-2">
                  <img src={editingProduct.image_url} alt="Preview" className="w-20 h-20 rounded object-cover border" />
                  <button onClick={() => updateField("image_url", "")}
                    className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Additional Images - Direct Upload */}
            <div>
              <Label>Additional Images</Label>
              <div className="flex gap-2 mt-1">
                <input type="file" accept="image/*" multiple ref={additionalImageRef} className="hidden" onChange={handleAdditionalImageUpload} />
                <Button type="button" variant="outline" className="flex-1" onClick={() => additionalImageRef.current?.click()} disabled={uploading}>
                  <Upload className="h-4 w-4 mr-2" /> {uploading ? "Uploading..." : "Upload Images"}
                </Button>
              </div>
              {editingProduct.additional_images.length > 0 && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {editingProduct.additional_images.map((url, i) => (
                    <div key={i} className="relative group">
                      <img src={url} alt="" className="w-16 h-16 rounded object-cover border" />
                      <button onClick={() => removeImage(i)}
                        className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2"><Switch checked={editingProduct.in_stock} onCheckedChange={v => updateField("in_stock", v)} /><Label>In Stock</Label></div>
              <div className="flex items-center gap-2"><Switch checked={editingProduct.featured} onCheckedChange={v => updateField("featured", v)} /><Label>Featured</Label></div>
            </div>
            <Button className="w-full" onClick={handleSaveProduct} disabled={uploading}>
              {editingProduct.id ? "Update Product" : "Add Product"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══════ ORDER DETAIL DIALOG ═══════ */}
      <OrderDetailDialog orderId={orderDetailId} orders={orders} onClose={() => setOrderDetailId(null)} />
    </div>
  );
};

const OrderDetailDialog = ({ orderId, orders, onClose }: { orderId: string | null; orders: Order[]; onClose: () => void }) => {
  const order = orders.find(o => o.id === orderId);
  const { data: items = [] } = useQuery({
    queryKey: ["order_items", orderId],
    queryFn: async () => {
      const { data, error } = await supabase.from("order_items").select("*").eq("order_id", orderId!);
      if (error) throw error;
      return data;
    },
    enabled: !!orderId,
  });

  if (!order) return null;

  return (
    <Dialog open={!!orderId} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Order {order.order_number}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-muted-foreground">Customer:</span><br /><span className="font-medium">{order.shipping_name || order.guest_name || "Guest"}</span></div>
            <div><span className="text-muted-foreground">Phone:</span><br /><span className="font-medium">{order.shipping_phone || "—"}</span></div>
            <div><span className="text-muted-foreground">Address:</span><br /><span className="font-medium">{[order.shipping_address, order.shipping_city, order.shipping_state].filter(Boolean).join(", ") || "—"}</span></div>
            <div><span className="text-muted-foreground">Payment:</span><br /><span className="font-medium capitalize">{order.payment_method || "cod"}</span></div>
            <div><span className="text-muted-foreground">Status:</span><br /><Badge variant="outline" className={`${(statusConfig[order.status] || statusConfig.confirmed).color} text-[10px]`}>{(statusConfig[order.status] || statusConfig.confirmed).label}</Badge></div>
            <div><span className="text-muted-foreground">Date:</span><br /><span className="font-medium">{new Date(order.created_at).toLocaleString()}</span></div>
          </div>
          <div className="border-t pt-3">
            <p className="font-medium text-sm mb-2">Order Items</p>
            {items.map((item: any) => (
              <div key={item.id} className="flex justify-between text-sm py-1">
                <span>{item.product_name} × {item.quantity}</span>
                <span className="font-medium">${(Number(item.price) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-sm border-t pt-2 mt-2">
              <span>Total</span>
              <span className="text-primary">${Number(order.total).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Admin;
