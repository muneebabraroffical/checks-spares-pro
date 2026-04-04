import { useParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import { useProducts } from "@/hooks/useProducts";
import { ChevronRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const CategoryPage = () => {
  const { id } = useParams();
  const category = CATEGORIES.find(c => c.id === id);
  const { data: dbProducts = [], isLoading } = useProducts(id);
  const anim = useScrollAnimation();

  if (!category) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Category Not Found</h1>
            <Link to="/shop" className="text-primary hover:underline">Browse all products</Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const Icon = category.icon;
  const products = dbProducts.map(p => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : undefined,
    image: p.image_url || "",
    category: p.categories?.slug || "",
    rating: Number(p.rating),
    reviews: p.review_count,
    badge: p.featured ? "Featured" : undefined,
  }));

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="bg-gradient-to-r from-primary/10 to-primary/5 py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
            <Link to="/" className="hover:text-primary">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/shop" className="hover:text-primary">Shop</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">{category.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
              <Icon className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{category.name}</h1>
              <p className="text-muted-foreground">{category.description}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 flex-1">
        <div ref={anim.ref} className={`container mx-auto px-4 transition-all duration-700 ${anim.isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-card border rounded-lg overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-muted" />
                  <div className="p-4 space-y-2"><div className="h-4 bg-muted rounded w-2/3" /><div className="h-4 bg-muted rounded w-1/4" /></div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map(p => <ProductCard key={p.id} {...p} />)}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-lg text-muted-foreground mb-2">No products in this category yet.</p>
              <p className="text-sm text-muted-foreground">Check back soon for new arrivals!</p>
            </div>
          )}

          <div className="mt-16">
            <h2 className="text-2xl font-bold mb-6">Other Categories</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {CATEGORIES.filter(c => c.id !== id).slice(0, 6).map(cat => (
                <Link key={cat.id} to={`/category/${cat.id}`} className="bg-card border rounded-xl p-4 text-center hover-lift">
                  <cat.icon className="h-6 w-6 text-primary mx-auto mb-2" />
                  <p className="text-xs font-medium">{cat.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CategoryPage;
