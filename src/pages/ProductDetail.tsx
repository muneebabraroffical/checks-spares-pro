import { useParams, Link } from "react-router-dom";
import { Star, ShoppingCart, ChevronRight, Minus, Plus, Truck, Shield, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useProduct, useProducts } from "@/hooks/useProducts";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { useState } from "react";

const ProductDetail = () => {
  const { id } = useParams();
  const { data: product, isLoading } = useProduct(id || "");
  const { data: allProducts = [] } = useProducts();
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
            <Link to="/shop" className="text-primary hover:underline">Browse all products</Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const relatedProducts = allProducts
    .filter(p => p.id !== product.id && p.category_id === product.category_id)
    .slice(0, 4);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        image: product.image_url || "",
        category: product.categories?.slug || "",
      });
    }
    toast.success(`${quantity}x ${product.name} added to cart`);
  };

  const price = Number(product.price);
  const originalPrice = product.original_price ? Number(product.original_price) : null;
  const rating = Number(product.rating);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="container mx-auto px-4 py-8 flex-1">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/shop" className="hover:text-primary">Shop</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
          <div className="rounded-xl overflow-hidden bg-muted aspect-square">
            <img src={product.image_url || ""} alt={product.name} className="w-full h-full object-cover" />
          </div>

          <div>
            {product.featured && <Badge className="mb-3">Featured</Badge>}
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <p className="text-sm text-muted-foreground mb-2">{product.categories?.name || ""}</p>
            {product.brand && <p className="text-sm text-muted-foreground mb-4">Brand: <span className="font-medium text-foreground">{product.brand}</span></p>}

            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-5 w-5 ${i < Math.floor(rating) ? "fill-warning text-warning" : "text-muted"}`} />
                ))}
              </div>
              <span className="font-medium">{rating}</span>
              <span className="text-muted-foreground">({product.review_count} reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-primary">${price.toFixed(2)}</span>
              {originalPrice && (
                <>
                  <span className="text-lg text-muted-foreground line-through">${originalPrice.toFixed(2)}</span>
                  <Badge variant="secondary" className="text-destructive">
                    Save {Math.round((1 - price / originalPrice) * 100)}%
                  </Badge>
                </>
              )}
            </div>

            <p className="text-muted-foreground mb-6">{product.description || "High-quality auto spare part designed for optimal performance and durability."}</p>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border rounded-md">
                <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus className="h-4 w-4" /></Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setQuantity(quantity + 1)}><Plus className="h-4 w-4" /></Button>
              </div>
              <Button size="lg" className="flex-1" onClick={handleAddToCart} disabled={!product.in_stock}>
                <ShoppingCart className="h-5 w-5 mr-2" /> {product.in_stock ? "Add to Cart" : "Out of Stock"}
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
              {[
                { icon: Truck, label: "Free Shipping" },
                { icon: Shield, label: "2 Year Warranty" },
                { icon: RotateCcw, label: "30 Day Returns" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="text-center">
                  <Icon className="h-5 w-5 text-primary mx-auto mb-1" />
                  <p className="text-xs font-medium">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="specs" className="mb-16">
          <TabsList>
            <TabsTrigger value="specs">Specifications</TabsTrigger>
            <TabsTrigger value="compatibility">Compatibility</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>
          <TabsContent value="specs" className="mt-4">
            <div className="bg-card border rounded-lg p-6">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ["Part Type", product.categories?.name || "—"],
                    ["Brand", product.brand || "—"],
                    ["Material", "Premium Grade"],
                    ["Warranty", "2 Years"],
                    ["OEM Compatible", "Yes"],
                  ].map(([k, v]) => (
                    <tr key={k} className="border-b last:border-0">
                      <td className="py-3 font-medium text-muted-foreground w-40">{k}</td>
                      <td className="py-3">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
          <TabsContent value="compatibility" className="mt-4">
            <div className="bg-card border rounded-lg p-6">
              <p className="text-muted-foreground mb-4">This part is compatible with the following vehicles:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                {["Toyota Camry 2018-2024", "Honda Civic 2016-2023", "Ford Focus 2015-2022", "Hyundai Elantra 2017-2024", "Nissan Altima 2019-2024", "Chevrolet Malibu 2016-2023"].map(v => (
                  <div key={v} className="flex items-center gap-2 p-2 bg-muted rounded">✓ {v}</div>
                ))}
              </div>
            </div>
          </TabsContent>
          <TabsContent value="reviews" className="mt-4">
            <div className="bg-card border rounded-lg p-6 space-y-4">
              {[
                { name: "John D.", rating: 5, text: "Perfect fit for my Camry. Excellent quality!", date: "2 weeks ago" },
                { name: "Sarah M.", rating: 4, text: "Good quality, fast shipping. Works perfectly.", date: "1 month ago" },
                { name: "Ahmed K.", rating: 5, text: "Best quality parts. Will order again for sure!", date: "3 weeks ago" },
              ].map((review, i) => (
                <div key={i} className="border-b last:border-0 pb-4 last:pb-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{review.name}</span>
                    <div className="flex">{Array.from({ length: review.rating }).map((_, j) => <Star key={j} className="h-3 w-3 fill-warning text-warning" />)}</div>
                    <span className="text-xs text-muted-foreground">{review.date}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.text}</p>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map(p => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  price={Number(p.price)}
                  originalPrice={p.original_price ? Number(p.original_price) : undefined}
                  image={p.image_url || ""}
                  category={p.categories?.slug || ""}
                  rating={Number(p.rating)}
                  reviews={p.review_count}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetail;
