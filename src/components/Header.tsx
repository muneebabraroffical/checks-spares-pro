import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingCart, User, Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { CATEGORIES } from "@/lib/constants";

const Header = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const { totalItems } = useCart();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      {/* Top bar */}
      <div className="bg-primary text-primary-foreground py-1.5 text-center text-sm">
        🚗 Free shipping on orders over $99 | Use code <span className="font-bold">SPARE10</span> for 10% off
      </div>

      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground text-sm font-black">CS</div>
            <span className="hidden sm:inline">Checks <span className="text-primary">Spares</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">Home</Link>
            <div className="relative" onMouseEnter={() => setMegaMenuOpen(true)} onMouseLeave={() => setMegaMenuOpen(false)}>
              <button className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
                Categories <ChevronDown className="h-3 w-3" />
              </button>
              {megaMenuOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-[700px] bg-background border rounded-lg shadow-xl p-6 grid grid-cols-3 gap-3 animate-fade-in">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.id}`}
                      className="flex items-center gap-2 p-2 rounded-md hover:bg-accent transition-colors text-sm"
                      onClick={() => setMegaMenuOpen(false)}
                    >
                      <cat.icon className="h-4 w-4 text-primary" />
                      <span>{cat.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link to="/shop" className="text-sm font-medium hover:text-primary transition-colors">Shop</Link>
            <Link to="/about" className="text-sm font-medium hover:text-primary transition-colors">About</Link>
            <Link to="/contact" className="text-sm font-medium hover:text-primary transition-colors">Contact</Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="hidden md:block">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search parts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-48 lg:w-64 h-9"
                />
              </form>
            </div>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen(!searchOpen)}>
              <Search className="h-5 w-5" />
            </Button>

            {/* Cart */}
            <Button variant="ghost" size="icon" className="relative" onClick={() => navigate("/cart")}>
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
                  {totalItems}
                </Badge>
              )}
            </Button>

            {/* User */}
            {user ? (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => navigate("/order-tracking")}>
                  <User className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={signOut} className="hidden sm:inline-flex text-xs">
                  Logout
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => navigate("/login")} className="hidden sm:inline-flex">
                Login
              </Button>
            )}

            {/* Mobile menu */}
            <Sheet>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon"><Menu className="h-5 w-5" /></Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetTitle>Menu</SheetTitle>
                <nav className="flex flex-col gap-4 mt-8">
                  <Link to="/" className="text-lg font-medium hover:text-primary transition-colors">Home</Link>
                  <Link to="/shop" className="text-lg font-medium hover:text-primary transition-colors">Shop All</Link>
                  <div className="border-t pt-4">
                    <p className="text-sm font-semibold text-muted-foreground mb-3">Categories</p>
                    <div className="flex flex-col gap-2">
                      {CATEGORIES.map((cat) => (
                        <Link key={cat.id} to={`/category/${cat.id}`} className="flex items-center gap-2 text-sm hover:text-primary py-1">
                          <cat.icon className="h-4 w-4" />
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="border-t pt-4 flex flex-col gap-2">
                    <Link to="/about" className="text-lg font-medium hover:text-primary">About</Link>
                    <Link to="/contact" className="text-lg font-medium hover:text-primary">Contact</Link>
                    <Link to="/order-tracking" className="text-lg font-medium hover:text-primary">Track Order</Link>
                    {!user && <Link to="/login" className="text-lg font-medium hover:text-primary">Login</Link>}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile search bar */}
        {searchOpen && (
          <form onSubmit={handleSearch} className="pb-3 md:hidden animate-fade-in">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search parts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" autoFocus />
            </div>
          </form>
        )}
      </div>
    </header>
  );
};

export default Header;
