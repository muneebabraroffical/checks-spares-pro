import { useState, useRef } from "react";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  productId: string;
  mainImage: string;
  productName: string;
}

const ProductImageGallery = ({ productId, mainImage, productName }: Props) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const imgRef = useRef<HTMLDivElement>(null);

  const { data: additionalImages = [] } = useQuery({
    queryKey: ["product_images", productId],
    queryFn: async () => {
      const { data } = await supabase
        .from("product_images")
        .select("image_url")
        .eq("product_id", productId)
        .order("sort_order");
      return data?.map((d) => d.image_url) || [];
    },
    enabled: !!productId,
  });

  const allImages = [mainImage, ...additionalImages].filter(Boolean);
  const currentImage = allImages[selectedIndex] || mainImage;

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <div className="space-y-3">
      {/* Main Image with Zoom */}
      <div
        ref={imgRef}
        className="relative rounded-xl overflow-hidden bg-muted aspect-square cursor-zoom-in group"
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        onClick={() => setZoomed(!zoomed)}
      >
        <img
          src={currentImage}
          alt={productName}
          className={`w-full h-full object-cover transition-transform duration-300 ${
            zoomed ? "scale-[2.5]" : "scale-100"
          }`}
          style={zoomed ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` } : {}}
          draggable={false}
        />
        {!zoomed && (
          <div className="absolute bottom-3 right-3 bg-background/80 backdrop-blur rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <ZoomIn className="h-4 w-4" />
          </div>
        )}

        {/* Nav arrows */}
        {allImages.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedIndex((prev) => (prev - 1 + allImages.length) % allImages.length); setZoomed(false); }}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedIndex((prev) => (prev + 1) % allImages.length); setZoomed(false); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {allImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {allImages.map((img, i) => (
            <button
              key={i}
              onClick={() => { setSelectedIndex(i); setZoomed(false); }}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                i === selectedIndex ? "border-primary ring-2 ring-primary/30" : "border-transparent hover:border-primary/40"
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductImageGallery;
