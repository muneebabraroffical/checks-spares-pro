import {
  Cog, Car, Disc3, Zap, Paintbrush, Armchair,
  Fan, Wind, CircleDot, Wrench, Nut, Hammer, Gauge
} from "lucide-react";

export const CATEGORIES = [
  { id: "engine-drivetrain", name: "Engine & Drivetrain", icon: Cog, description: "Pistons, gaskets, timing belts, clutch kits & more" },
  { id: "suspension-steering", name: "Suspension & Steering", icon: Car, description: "Shock absorbers, struts, tie rods, ball joints" },
  { id: "brake-system", name: "Brake System", icon: Disc3, description: "Brake pads, rotors, calipers, brake fluid" },
  { id: "electrical-electronics", name: "Electrical & Electronics", icon: Zap, description: "Batteries, alternators, starters, sensors" },
  { id: "body-exterior", name: "Body & Exterior", icon: Paintbrush, description: "Bumpers, mirrors, headlights, fenders" },
  { id: "interior-comfort", name: "Interior & Comfort", icon: Armchair, description: "Seats, floor mats, dashboard components" },
  { id: "cooling-hvac", name: "Cooling & HVAC", icon: Fan, description: "Radiators, thermostats, AC compressors" },
  { id: "exhaust-emission", name: "Exhaust & Emission Control", icon: Wind, description: "Catalytic converters, mufflers, O2 sensors" },
  { id: "tires-wheels", name: "Tires & Wheels", icon: CircleDot, description: "Tires, rims, wheel bearings, lug nuts" },
  { id: "maintenance-service", name: "Maintenance & Service Parts", icon: Wrench, description: "Oil filters, spark plugs, air filters" },
  { id: "fasteners-hardware", name: "Fasteners & Hardware", icon: Nut, description: "Bolts, nuts, clips, gaskets, washers" },
  { id: "tools-workshop", name: "Tools & Workshop", icon: Hammer, description: "Wrenches, jacks, diagnostic tools" },
  { id: "special-performance", name: "Special/Performance Parts", icon: Gauge, description: "Turbo kits, exhaust upgrades, ECU tuning" },
] as const;

export const SAMPLE_PRODUCTS = [
  { id: "1", name: "Premium Brake Pad Set", price: 49.99, originalPrice: 69.99, image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=300&fit=crop", category: "brake-system", rating: 4.8, reviews: 124, badge: "Best Seller" },
  { id: "2", name: "High-Performance Air Filter", price: 29.99, image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=300&fit=crop", category: "maintenance-service", rating: 4.6, reviews: 89 },
  { id: "3", name: "LED Headlight Kit H11", price: 89.99, originalPrice: 119.99, image: "https://images.unsplash.com/photo-1489824904134-891ab64532f1?w=400&h=300&fit=crop", category: "electrical-electronics", rating: 4.9, reviews: 201, badge: "New" },
  { id: "4", name: "Ceramic Brake Rotor Set", price: 159.99, image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop", category: "brake-system", rating: 4.7, reviews: 67 },
  { id: "5", name: "Timing Belt Kit", price: 79.99, originalPrice: 99.99, image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400&h=300&fit=crop", category: "engine-drivetrain", rating: 4.5, reviews: 156, badge: "Sale" },
  { id: "6", name: "Sport Suspension Kit", price: 299.99, image: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&h=300&fit=crop", category: "suspension-steering", rating: 4.8, reviews: 43 },
  { id: "7", name: "Turbo Boost Controller", price: 199.99, image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop", category: "special-performance", rating: 4.4, reviews: 32, badge: "Hot" },
  { id: "8", name: "All-Weather Floor Mats", price: 59.99, image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&h=300&fit=crop", category: "interior-comfort", rating: 4.6, reviews: 178 },
];
