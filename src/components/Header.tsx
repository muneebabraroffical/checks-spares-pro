import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingCart, User, Menu, ChevronDown, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { CATEGORIES } from "@/lib/constants";
import { supabase } from "@/integrations/supabase/client";

interface SearchResult {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  slug: string;
}

const Header = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const { totalItems } = useCart();
  const { user, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();

  // Live search
  useEffect(() => {
    if (searchQuery.trim().length < 2) { setSearchResults([]); return; }
    const timer = setTimeout(async () => {
      const { data } = await supabase
        .from("products")
        .select("id, name, price, image_url, slug")
        .ilike("name", `%${searchQuery.trim()}%`)
        .limit(6);
      setSearchResults(data || []);
      setShowResults(true);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowResults(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
      setShowResults(false);
    }
  };

  const goToProduct = (id: string) => {
    navigate(`/product/${id}`);
    setSearchQuery("");
    setShowResults(false);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <BannerBar />

      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground text-sm font-black">CS</div>
            <span className="hidden sm:inline">Checks <span className="text-primary">Spares</span></span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">Home</Link>
            <div className="relative" onMouseEnter={() => setMegaMenuOpen(true)} onMouseLeave={() => setMegaMenuOpen(false)}>
              <button className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
                Categories <ChevronDown className="h-3 w-3" />
              </button>
              {megaMenuOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-[700px] bg-background border rounded-lg shadow-xl p-6 grid grid-cols-3 gap-3 animate-fade-in">
                  {CATEGORIES.map((cat) => (
                    <Link key={cat.id} to={`/category/${cat.id}`}
                      className="flex items-center gap-2 p-2 rounded-md hover:bg-accent transition-colors text-sm"
                      onClick={() => setMegaMenuOpen(false)}>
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

          <div className="flex items-center gap-2">
            {/* Desktop live search */}
            <div className="hidden md:block relative" ref={searchRef}>
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search parts..." value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setShowResults(true)}
                  className="pl-9 w-48 lg:w-64 h-9" />
              </form>
              {showResults && searchResults.length > 0 && (
                <div className="absolute top-full mt-1 w-80 bg-background border rounded-lg shadow-xl overflow-hidden z-50 animate-fade-in">
                  {searchResults.map(p => (
                    <button key={p.id} onClick={() => goToProduct(p.id)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-accent transition-colors text-left">
                      {p.image_url ? (
                        <img src={p.image_url} alt="" className="w-10 h-10 rounded object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded bg-muted" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{p.name}</p>
                        <p className="text-xs text-primary font-bold">${Number(p.price).toFixed(2)}</p>
                      </div>
                    </button>
                  ))}
                  <button onClick={() => { handleSearch(new Event("submit") as any); }}
                    className="w-full p-2 text-center text-xs text-primary hover:bg-accent border-t">
                    View all results →
                  </button>
                </div>
              )}
            </div>

            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen(!searchOpen)}>
              <Search className="h-5 w-5" />
            </Button>

            {/* Admin Panel Button - Only shown to admin users */}
            {isAdmin && (
              <Button variant="outline" size="sm" onClick={() => navigate("/admin")} className="hidden sm:inline-flex gap-1 text-xs border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground">
                <Shield className="h-3.5 w-3.5" /> Admin
              </Button>
            )}

            <Button variant="ghost" size="icon" className="relative" onClick={() => navigate("/cart")}>
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
                  {totalItems}
                </Badge>
              )}
            </Button>

            {user ? (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => navigate("/order-tracking")}>
                  <User className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={signOut} className="hidden sm:inline-flex text-xs">Logout</Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => navigate("/login")} className="hidden sm:inline-flex">Login</Button>
            )}

            <Sheet>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon"><Menu className="h-5 w-5" /></Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 flex flex-col overflow-hidden">
                <SheetTitle>Menu</SheetTitle>
                <nav className="flex flex-col gap-4 mt-8 overflow-y-auto flex-1 pb-8">
                  <Link to="/" className="text-lg font-medium hover:text-primary transition-colors">Home</Link>
                  <Link to="/shop" className="text-lg font-medium hover:text-primary transition-colors">Shop All</Link>
                  <div className="border-t pt-4">
                    <p className="text-sm font-semibold text-muted-foreground mb-3">Categories</p>
                    <div className="flex flex-col gap-2">
                      {CATEGORIES.map((cat) => (
                        <Link key={cat.id} to={`/category/${cat.id}`} className="flex items-center gap-2 text-sm hover:text-primary py-1">
                          <cat.icon className="h-4 w-4" />{cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="border-t pt-4 flex flex-col gap-2">
                    <Link to="/about" className="text-lg font-medium hover:text-primary">About</Link>
                    <Link to="/contact" className="text-lg font-medium hover:text-primary">Contact</Link>
                    <Link to="/order-tracking" className="text-lg font-medium hover:text-primary">Track Order</Link>
                    {isAdmin && <Link to="/admin" className="text-lg font-medium text-primary flex items-center gap-2"><Shield className="h-4 w-4" /> Admin Panel</Link>}
                    {!user && <Link to="/login" className="text-lg font-medium hover:text-primary">Login</Link>}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {searchOpen && (
          <div className="pb-3 md:hidden animate-fade-in relative" ref={searchOpen ? searchRef : undefined}>
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search parts..." value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setShowResults(true)}
                  className="pl-9" autoFocus />
              </div>
            </form>
            {showResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-background border rounded-lg shadow-xl overflow-hidden z-50 animate-fade-in mx-4">
                {searchResults.map(p => (
                  <button key={p.id} onClick={() => goToProduct(p.id)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-accent transition-colors text-left">
                    {p.image_url ? (
                      <img src={p.image_url} alt="" className="w-10 h-10 rounded object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded bg-muted" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-primary font-bold">${Number(p.price).toFixed(2)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

// Dynamic banner bar
const BannerBar = () => {
  const [banner, setBanner] = useState<{ text: string; enabled: boolean } | null>(null);

  useEffect(() => {
    supabase.from("site_settings").select("key, value").in("key", ["banner_text", "banner_enabled"])
      .then(({ data }) => {
        if (data) {
          const map: Record<string, string> = {};
          data.forEach(d => { map[d.key] = d.value; });
          setBanner({ text: map.banner_text || "", enabled: map.banner_enabled !== "false" });
        }
      });
  }, []);

  if (!banner || !banner.enabled || !banner.text) return null;

  return (
    <div className="bg-primary text-primary-foreground py-1.5 text-center text-sm">
      {banner.text}
    </div>
  );
};

export default Header;
