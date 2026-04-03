import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShoppingCart, FolderOpen, Users, Settings,
  Plus, Search, Edit, Trash2, TrendingUp, DollarSign, Eye, ArrowUpRight,
  BarChart3, LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { SAMPLE_PRODUCTS, CATEGORIES } from "@/lib/constants";

const statCards = [
  { title: "Total Revenue", value: "$24,580", change: "+12.5%", icon: DollarSign },
  { title: "Orders", value: "156", change: "+8.2%", icon: ShoppingCart },
  { title: "Products", value: "1,248", change: "+3.1%", icon: Package },
  { title: "Customers", value: "892", change: "+15.3%", icon: Users },
];

const recentOrders = [
  { id: "CS-0847", customer: "John Doe", total: "$189.97", status: "shipped", date: "Jan 16, 2024" },
  { id: "CS-0846", customer: "Sarah M.", total: "$79.99", status: "processing", date: "Jan 16, 2024" },
  { id: "CS-0845", customer: "Mike R.", total: "$349.98", status: "confirmed", date: "Jan 15, 2024" },
  { id: "CS-0844", customer: "Emily W.", total: "$59.99", status: "delivered", date: "Jan 15, 2024" },
  { id: "CS-0843", customer: "Alex T.", total: "$129.99", status: "shipped", date: "Jan 14, 2024" },
];

const statusColors: Record<string, string> = {
  confirmed: "bg-warning/10 text-warning",
  processing: "bg-primary/10 text-primary",
  shipped: "bg-success/10 text-success",
  delivered: "bg-muted text-muted-foreground",
};

const Admin = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "categories", label: "Categories", icon: FolderOpen },
    { id: "customers", label: "Customers", icon: Users },
  ];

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
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <p className="text-xs text-success flex items-center gap-1 mt-1">
                        <ArrowUpRight className="h-3 w-3" /> {stat.change} from last month
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle className="text-lg">Recent Orders</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setActiveTab("orders")}>View All</Button>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentOrders.map(order => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.id}</TableCell>
                          <TableCell>{order.customer}</TableCell>
                          <TableCell>{order.total}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusColors[order.status]}`}>
                              {order.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{order.date}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Products */}
          {activeTab === "products" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search products..." className="pl-9" />
                </div>
                <Button><Plus className="h-4 w-4 mr-1" /> Add Product</Button>
              </div>
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {SAMPLE_PRODUCTS.map(product => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <img src={product.image} alt="" className="w-10 h-10 rounded object-cover" />
                              <span className="font-medium">{product.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize">{product.category.replace(/-/g, " ")}</TableCell>
                          <TableCell>${product.price.toFixed(2)}</TableCell>
                          <TableCell>{product.rating} ⭐</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Orders */}
          {activeTab === "orders" && (
            <div className="space-y-4 animate-fade-in">
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentOrders.map(order => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.id}</TableCell>
                          <TableCell>{order.customer}</TableCell>
                          <TableCell>{order.total}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusColors[order.status]}`}>
                              {order.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{order.date}</TableCell>
                          <TableCell><Button variant="ghost" size="sm">View</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Categories */}
          {activeTab === "categories" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex justify-end"><Button><Plus className="h-4 w-4 mr-1" /> Add Category</Button></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {CATEGORIES.map(cat => (
                  <Card key={cat.id} className="hover-lift">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <cat.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                      <h3 className="font-semibold">{cat.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{cat.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Customers */}
          {activeTab === "customers" && (
            <div className="space-y-4 animate-fade-in">
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Orders</TableHead>
                        <TableHead>Total Spent</TableHead>
                        <TableHead>Joined</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { name: "John Doe", email: "john@example.com", orders: 5, spent: "$489.95", joined: "Dec 2023" },
                        { name: "Sarah Miller", email: "sarah@example.com", orders: 3, spent: "$279.97", joined: "Jan 2024" },
                        { name: "Mike Ross", email: "mike@example.com", orders: 8, spent: "$892.40", joined: "Nov 2023" },
                        { name: "Emily Wang", email: "emily@example.com", orders: 2, spent: "$119.98", joined: "Jan 2024" },
                      ].map((c, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{c.name}</TableCell>
                          <TableCell>{c.email}</TableCell>
                          <TableCell>{c.orders}</TableCell>
                          <TableCell>{c.spent}</TableCell>
                          <TableCell className="text-muted-foreground">{c.joined}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Admin;
