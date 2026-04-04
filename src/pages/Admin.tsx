import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShoppingCart, FolderOpen, Users, Plus, Search, Edit, Trash2,
  DollarSign, Eye, ArrowUpRight, LogOut, X, Upload
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { useProducts, useCategories, type Product } from "@/hooks/useProducts";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const statCards = [
  { title: "Total Revenue", value: "$24,580", change: "+12.5%", icon: DollarSign },
  { title: "Orders", value: "156", change: "+8.2%", icon: ShoppingCart },
  { title: "Products", value: "—", change: "", icon: Package },
  { title: "Customers", value: "892", change: "+15.3%", icon: Users },
];

const statusColors: Record<string, string> = {
  confirmed: "bg-warning/10 text-warning",
  processing: "bg-primary/10 text-primary",
  shipped: "bg-success/10 text-success",
  delivered: "bg-muted text-muted-foreground",
};

const emptyProduct = {
  name: "", slug: "", description: "", price: 0, original_price: null as number | null,
  image_url: "", category_id: "", brand: "", rating: 0, review_count: 0, in_stock: true, featured: false,
};

const Admin = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [productDialog, setProductDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<typeof emptyProduct & { id?: string }>(emptyProduct);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [] } = useCategories();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "categories", label: "Categories", icon: FolderOpen },
  ];

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddProduct = () => {
    setEditingProduct(emptyProduct);
    setProductDialog(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description || "",
      price: Number(product.price),
      original_price: product.original_price ? Number(product.original_price) : null,
      image_url: product.image_url || "",
      category_id: product.category_id || "",
      brand: product.brand || "",
      rating: Number(product.rating),
      review_count: product.review_count,
      in_stock: product.in_stock,
      featured: product.featured,
    });
    setProductDialog(true);
  };

  const handleSaveProduct = async () => {
    if (!editingProduct.name || !editingProduct.price) {
      toast.error("Name and price are required"); return;
    }
    const slug = editingProduct.slug || editingProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const payload = {
      name: editingProduct.name,
      slug,
      description: editingProduct.description || null,
      price: editingProduct.price,
      original_price: editingProduct.original_price || null,
      image_url: editingProduct.image_url || null,
      category_id: editingProduct.category_id || null,
      brand: editingProduct.brand || null,
      rating: editingProduct.rating,
      review_count: editingProduct.review_count,
      in_stock: editingProduct.in_stock,
      featured: editingProduct.featured,
    };

    try {
      if (editingProduct.id) {
        const { error } = await supabase.from("products").update(payload).eq("id", editingProduct.id);
        if (error) throw error;
        toast.success("Product updated!");
      } else {
        const { error } = await supabase.from("products").insert(payload);
        if (error) throw error;
        toast.success("Product added!");
      }
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setProductDialog(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to save product");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
      toast.success("Product deleted");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const updateField = (field: string, value: any) =>
    setEditingProduct(prev => ({ ...prev, [field]: value }));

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
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id ? "bg-primary text-primary-foreground" : "hover:bg-accent text-muted-foreground hover:text-foreground"
              }`}
            >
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
        <header className="bg-card border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h1 className="text-xl font-bold capitalize">{activeTab}</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">{user?.email}</span>
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold">
              {user?.email?.[0]?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Dashboard */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, i) => (
                  <Card key={i}>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-muted-foreground">{stat.title}</span>
                        <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                          <stat.icon className="h-4 w-4 text-primary" />
                        </div>
                      </div>
                      <div className="text-2xl font-bold">
                        {stat.title === "Products" ? products.length : stat.value}
                      </div>
                      {stat.change && (
                        <p className="text-xs text-success flex items-center gap-1 mt-1">
                          <ArrowUpRight className="h-3 w-3" /> {stat.change} from last month
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Products */}
          {activeTab === "products" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search products..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <Button onClick={openAddProduct}><Plus className="h-4 w-4 mr-1" /> Add Product</Button>
              </div>
              <Card>
                <CardContent className="p-0">
                  {productsLoading ? (
                    <div className="p-8 text-center text-muted-foreground">Loading products...</div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Brand</TableHead>
                          <TableHead>Stock</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredProducts.map(product => (
                          <TableRow key={product.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                {product.image_url && <img src={product.image_url} alt="" className="w-10 h-10 rounded object-cover" />}
                                <div>
                                  <span className="font-medium text-sm">{product.name}</span>
                                  {product.featured && <Badge variant="secondary" className="ml-2 text-[10px]">Featured</Badge>}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{product.categories?.name || "—"}</TableCell>
                            <TableCell>
                              <span className="font-medium">${Number(product.price).toFixed(2)}</span>
                              {product.original_price && (
                                <span className="text-xs text-muted-foreground line-through ml-1">${Number(product.original_price).toFixed(2)}</span>
                              )}
                            </TableCell>
                            <TableCell className="text-sm">{product.brand || "—"}</TableCell>
                            <TableCell>
                              <Badge variant={product.in_stock ? "default" : "destructive"} className="text-[10px]">
                                {product.in_stock ? "In Stock" : "Out"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditProduct(product)}><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteProduct(product.id)}><Trash2 className="h-4 w-4" /></Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Orders */}
          {activeTab === "orders" && (
            <div className="animate-fade-in">
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">Orders will appear here</p>
                  <p className="text-sm">Once customers place orders, they'll show up in this panel.</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Categories */}
          {activeTab === "categories" && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(cat => (
                  <Card key={cat.id} className="hover-lift">
                    <CardContent className="p-5">
                      <h3 className="font-semibold">{cat.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{cat.description}</p>
                      <p className="text-xs text-primary mt-2">{products.filter(p => p.category_id === cat.id).length} products</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Product Dialog */}
      <Dialog open={productDialog} onOpenChange={setProductDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct.id ? "Edit Product" : "Add New Product"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label>Product Name *</Label><Input value={editingProduct.name} onChange={e => updateField("name", e.target.value)} placeholder="Brake Pad Set" /></div>
              <div><Label>Brand</Label><Input value={editingProduct.brand} onChange={e => updateField("brand", e.target.value)} placeholder="Bosch" /></div>
            </div>
            <div><Label>Description</Label><Textarea value={editingProduct.description} onChange={e => updateField("description", e.target.value)} rows={3} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><Label>Price *</Label><Input type="number" value={editingProduct.price} onChange={e => updateField("price", +e.target.value)} /></div>
              <div><Label>Original Price</Label><Input type="number" value={editingProduct.original_price || ""} onChange={e => updateField("original_price", e.target.value ? +e.target.value : null)} /></div>
              <div>
                <Label>Category</Label>
                <Select value={editingProduct.category_id} onValueChange={v => updateField("category_id", v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Image URL</Label><Input value={editingProduct.image_url} onChange={e => updateField("image_url", e.target.value)} placeholder="https://..." /></div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2"><Switch checked={editingProduct.in_stock} onCheckedChange={v => updateField("in_stock", v)} /><Label>In Stock</Label></div>
              <div className="flex items-center gap-2"><Switch checked={editingProduct.featured} onCheckedChange={v => updateField("featured", v)} /><Label>Featured</Label></div>
            </div>
            <Button className="w-full" onClick={handleSaveProduct}>
              {editingProduct.id ? "Update Product" : "Add Product"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
