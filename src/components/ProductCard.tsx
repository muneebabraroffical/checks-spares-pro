import { Link } from "react-router-dom";
import { ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  rating?: number;
  reviews?: number;
  badge?: string;
}

const ProductCard = ({ id, name, price, originalPrice, image, category, rating, reviews, badge }: ProductCardProps) => {
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ id, name, price, image, category });
    toast.success(`${name} added to cart`);
  };

  return (
    <Link to={`/product/${id}`} className="group block">
      <div className="bg-card rounded-lg border overflow-hidden hover-lift">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img src={image} alt={name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          {badge && (
            <Badge className="absolute top-3 left-3 text-xs">{badge}</Badge>
          )}
          <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors" />
          <Button
            size="icon"
            className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 h-9 w-9"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-4">
          <p className="text-xs text-muted-foreground mb-1 capitalize">{category.replace(/-/g, " ")}</p>
          <h3 className="font-semibold text-sm mb-2 group-hover:text-primary transition-colors line-clamp-2">{name}</h3>
          {rating && (
            <div className="flex items-center gap-1 mb-2">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" />
              <span className="text-xs font-medium">{rating}</span>
              {reviews && <span className="text-xs text-muted-foreground">({reviews})</span>}
            </div>
          )}
          <div className="flex items-center gap-2">
            <span className="font-bold text-primary">${price.toFixed(2)}</span>
            {originalPrice && (
              <span className="text-sm text-muted-foreground line-through">${originalPrice.toFixed(2)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
