import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Truck, Shield, Clock, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useScrollAnimation, useCountUp } from "@/hooks/useScrollAnimation";
import { CATEGORIES } from "@/lib/constants";
import { useFeaturedProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";

const StatCounter = ({ end, suffix, label }: { end: number; suffix: string; label: string }) => {
  const { ref, isVisible } = useScrollAnimation();
  const { count, startCounting } = useCountUp(end);
  useEffect(() => { if (isVisible) startCounting(); }, [isVisible]);
  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl font-bold text-primary">{count}{suffix}</div>
      <p className="text-muted-foreground text-sm mt-1">{label}</p>
    </div>
  );
};

const Index = () => {
  const heroAnim = useScrollAnimation();
  const catAnim = useScrollAnimation();
  const prodAnim = useScrollAnimation();
  const whyAnim = useScrollAnimation();
  const { data: featuredProducts = [] } = useFeaturedProducts();

  const [heroContent, setHeroContent] = useState({
    hero_badge: "#1 Auto Spare Parts Store",
    hero_title: "Find The Right Spare Parts For Your Vehicle",
    hero_subtitle: "Quality auto parts from trusted brands. Fast delivery, warranty guaranteed, and expert support.",
    hero_bg_image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920",
    feature_text_1: "Free Shipping $99+",
    feature_text_2: "Warranty Covered",
    feature_text_3: "Same Day Dispatch",
  });

  useEffect(() => {
    supabase.from("site_settings").select("key, value")
      .in("key", ["hero_badge", "hero_title", "hero_subtitle", "hero_bg_image", "feature_text_1", "feature_text_2", "feature_text_3"])
      .then(({ data }) => {
        if (data && data.length > 0) {
          const updates: Record<string, string> = {};
          data.forEach(d => { if (d.value) updates[d.key] = d.value; });
          setHeroContent(prev => ({ ...prev, ...updates }));
        }
      });
  }, []);

  const renderTitle = () => {
    const title = heroContent.hero_title;
    const parts = title.split(/(Spare Parts)/i);
    return parts.map((part, i) =>
      part.toLowerCase() === "spare parts" ? <span key={i} className="text-primary">{part}</span> : part
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-5" style={{ backgroundImage: `url('${heroContent.hero_bg_image}')` }} />
        <div ref={heroAnim.ref} className={`container mx-auto px-4 relative z-10 transition-all duration-700 ${heroAnim.isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="max-w-2xl mx-auto text-center">
            {heroContent.hero_badge && (
              <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-6">
                {heroContent.hero_badge}
              </span>
            )}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              {renderTitle()}
            </h1>
            {heroContent.hero_subtitle && (
              <p className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto">
                {heroContent.hero_subtitle}
              </p>
            )}
            <form className="flex gap-2 max-w-lg mx-auto mb-6" onSubmit={(e) => e.preventDefault()}>
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input placeholder="Search by part name, number, or vehicle..." className="pl-10 h-12 text-base" />
              </div>
              <Button size="lg" className="h-12 px-6">Search</Button>
            </form>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
              {heroContent.feature_text_1 && <span className="flex items-center gap-1"><Truck className="h-4 w-4 text-primary" /> {heroContent.feature_text_1}</span>}
              {heroContent.feature_text_2 && <span className="flex items-center gap-1"><Shield className="h-4 w-4 text-primary" /> {heroContent.feature_text_2}</span>}
              {heroContent.feature_text_3 && <span className="flex items-center gap-1"><Clock className="h-4 w-4 text-primary" /> {heroContent.feature_text_3}</span>}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 lg:py-20">
        <div ref={catAnim.ref} className={`container mx-auto px-4 transition-all duration-700 ${catAnim.isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">Shop By Category</h2>
            <p className="text-muted-foreground max-w-md mx-auto">Browse our extensive collection of auto spare parts organized by category</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat, i) => (
              <Link key={cat.id} to={`/category/${cat.id}`}
                className="group bg-card border rounded-xl p-5 text-center hover-lift"
                style={{ animationDelay: `${i * 50}ms` }}>
                <div className="w-12 h-12 mx-auto mb-3 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                  <cat.icon className="h-6 w-6" />
                </div>
                <h3 className="font-medium text-sm leading-tight">{cat.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-muted/50">
        <div ref={prodAnim.ref} className={`container mx-auto px-4 transition-all duration-700 ${prodAnim.isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-1">Featured Products</h2>
              <p className="text-muted-foreground">Top-rated parts loved by our customers</p>
            </div>
            <Button variant="outline" asChild><Link to="/shop">View All <ChevronRight className="h-4 w-4 ml-1" /></Link></Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} id={product.id} name={product.name}
                price={Number(product.price)} originalPrice={product.original_price ? Number(product.original_price) : undefined}
                image={product.image_url || "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400"}
                category={product.categories?.slug || ""} rating={Number(product.rating)}
                reviews={product.review_count} badge={product.featured ? "Featured" : undefined} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 lg:py-20">
        <div ref={whyAnim.ref} className={`container mx-auto px-4 transition-all duration-700 ${whyAnim.isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Checks Spares?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {[
              { icon: Shield, title: "Quality Guaranteed", desc: "All parts are OEM or premium aftermarket with full warranty coverage." },
              { icon: Truck, title: "Fast Delivery", desc: "Same-day dispatch on orders placed before 2 PM. Free shipping on $99+." },
              { icon: Star, title: "Expert Support", desc: "Our team of auto experts is ready to help you find the right parts." },
            ].map((item, i) => (
              <div key={i} className="text-center p-6 rounded-xl border bg-card hover-lift">
                <div className="w-14 h-14 mx-auto mb-4 bg-primary/10 rounded-xl flex items-center justify-center">
                  <item.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCounter end={50000} suffix="+" label="Parts Sold" />
            <StatCounter end={15000} suffix="+" label="Happy Customers" />
            <StatCounter end={200} suffix="+" label="Brands" />
            <StatCounter end={12} suffix="" label="Years Experience" />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
