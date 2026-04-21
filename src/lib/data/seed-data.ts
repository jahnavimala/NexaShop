export const SEED_PRODUCTS = [
  // ── Electronics ──────────────────────────────────────────────────────
  {
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise canceling with Auto NC Optimizer. Crystal clear hands-free calling and up to 30-hour battery life.',
    price: 349.99, original_price: 399.99, category: 'Electronics', subcategory: 'Audio',
    tags: ['noise-canceling', 'wireless', 'bluetooth', 'premium', 'headphones'],
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    rating: 4.8, review_count: 2847, stock: 50, brand: 'Sony',
    features: { battery: '30h', connectivity: 'Bluetooth 5.2', weight: '250g' }
  },
  {
    name: 'Apple MacBook Air M3',
    description: 'Supercharged by M3 chip. All-day battery life, stunning Liquid Retina display, and fanless design.',
    price: 1299.99, original_price: 1299.99, category: 'Electronics', subcategory: 'Laptops',
    tags: ['laptop', 'apple', 'm3', 'lightweight', 'productivity'],
    image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
    rating: 4.9, review_count: 5612, stock: 30, brand: 'Apple',
    features: { ram: '8GB', storage: '256GB SSD', display: '13.6 inch Retina' }
  },
  {
    name: 'Samsung 4K OLED Monitor 27"',
    description: 'Professional OLED display with 0.1ms response time, 240Hz refresh rate and stunning color accuracy.',
    price: 699.99, original_price: 849.99, category: 'Electronics', subcategory: 'Monitors',
    tags: ['4k', 'oled', 'gaming', 'monitor', 'professional'],
    image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600',
    rating: 4.7, review_count: 1203, stock: 20, brand: 'Samsung',
    features: { resolution: '3840x2160', refresh: '240Hz', panel: 'OLED' }
  },
  {
    name: 'iPad Pro 12.9" M4',
    description: 'The ultimate iPad experience with M4 chip, Ultra Retina XDR display and Apple Pencil Pro support.',
    price: 1099.99, original_price: 1099.99, category: 'Electronics', subcategory: 'Tablets',
    tags: ['ipad', 'tablet', 'apple', 'drawing', 'productivity'],
    image_url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600',
    rating: 4.8, review_count: 3421, stock: 40, brand: 'Apple',
    features: { chip: 'M4', display: '12.9 inch OLED', storage: '256GB' }
  },
  {
    name: 'DJI Mini 4 Pro Drone',
    description: 'Lightweight drone under 249g with 4K/60fps video, 3-axis gimbal, and up to 34 minutes flight time.',
    price: 759.99, original_price: 759.99, category: 'Electronics', subcategory: 'Drones',
    tags: ['drone', 'camera', 'dji', 'aerial', 'photography'],
    image_url: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600',
    rating: 4.6, review_count: 892, stock: 25, brand: 'DJI',
    features: { maxFlightTime: '34min', camera: '4K/60fps', weight: '249g' }
  },
  {
    name: 'Logitech MX Master 3S Mouse',
    description: 'Ultra-fast MagSpeed scroll wheel, 8000 DPI sensor, works on any surface including glass.',
    price: 99.99, original_price: 109.99, category: 'Electronics', subcategory: 'Peripherals',
    tags: ['mouse', 'wireless', 'logitech', 'productivity', 'ergonomic'],
    image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600',
    rating: 4.7, review_count: 4211, stock: 80, brand: 'Logitech',
    features: { dpi: '8000', battery: '70 days', connectivity: 'USB-C' }
  },
  {
    name: 'GoPro HERO 12 Black',
    description: 'Capture the moment with 5.3K video, HyperSmooth 6.0 stabilization, and waterproof to 33ft.',
    price: 399.99, original_price: 449.99, category: 'Electronics', subcategory: 'Cameras',
    tags: ['gopro', 'action-camera', 'waterproof', 'adventure', '4k'],
    image_url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600',
    rating: 4.5, review_count: 1876, stock: 45, brand: 'GoPro',
    features: { video: '5.3K/60fps', waterproof: '10m', stabilization: 'HyperSmooth 6.0' }
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Built-in S Pen, 200MP camera, Snapdragon 8 Gen 3, and 5000mAh titanium-frame flagship.',
    price: 1299.99, original_price: 1299.99, category: 'Electronics', subcategory: 'Smartphones',
    tags: ['samsung', 'smartphone', 'android', '5g', 'flagship'],
    image_url: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600',
    rating: 4.6, review_count: 7821, stock: 60, brand: 'Samsung',
    features: { camera: '200MP', battery: '5000mAh', display: '6.8 inch QHD+' }
  },
  // ── Clothing ─────────────────────────────────────────────────────────
  {
    name: "Arc'teryx Beta AR Jacket",
    description: 'The most versatile mountain shell jacket with GORE-TEX protection for year-round alpine adventures.',
    price: 599.99, original_price: 599.99, category: 'Clothing', subcategory: 'Outerwear',
    tags: ['jacket', 'waterproof', 'hiking', 'outdoor', 'gore-tex'],
    image_url: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600',
    rating: 4.8, review_count: 643, stock: 30, brand: "Arc'teryx",
    features: { material: 'GORE-TEX Pro', weight: '485g', fit: 'Regular' }
  },
  {
    name: 'Nike Air Max 270',
    description: 'Max Air unit delivers all-day comfort. The tallest heel Air unit in Nike history.',
    price: 149.99, original_price: 159.99, category: 'Clothing', subcategory: 'Footwear',
    tags: ['nike', 'running', 'sneakers', 'casual', 'comfortable'],
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    rating: 4.6, review_count: 12340, stock: 100, brand: 'Nike',
    features: { sole: 'Max Air 270', upper: 'Engineered mesh', sizes: '7-14' }
  },
  {
    name: 'Levi\'s 512 Slim Taper Jeans',
    description: 'Slim through the seat and thigh with a tapered leg. Classic 5-pocket styling in stretch denim.',
    price: 69.99, original_price: 79.99, category: 'Clothing', subcategory: 'Bottoms',
    tags: ['jeans', 'denim', 'slim', 'casual', 'levis'],
    image_url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600',
    rating: 4.4, review_count: 8920, stock: 120, brand: "Levi's",
    features: { fit: 'Slim Taper', material: '99% Cotton 1% Elastane', rise: 'Mid Rise' }
  },
  {
    name: 'Patagonia Nano Puff Jacket',
    description: 'Windproof, water-resistant jacket with PrimaLoft insulation. Compresses into its own pocket.',
    price: 249.99, original_price: 249.99, category: 'Clothing', subcategory: 'Outerwear',
    tags: ['jacket', 'insulated', 'packable', 'outdoor', 'patagonia'],
    image_url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600',
    rating: 4.7, review_count: 2341, stock: 55, brand: 'Patagonia',
    features: { insulation: 'PrimaLoft Gold', weight: '312g', packable: true }
  },
  {
    name: 'Adidas Ultraboost 23',
    description: 'Responsive Boost midsole and Primeknit upper deliver the best running feel with every stride.',
    price: 189.99, original_price: 189.99, category: 'Clothing', subcategory: 'Footwear',
    tags: ['adidas', 'running', 'sneakers', 'boost', 'performance'],
    image_url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600',
    rating: 4.6, review_count: 5672, stock: 75, brand: 'Adidas',
    features: { midsole: 'Boost', upper: 'Primeknit+', drop: '10mm' }
  },
  // ── Books ─────────────────────────────────────────────────────────────
  {
    name: 'Atomic Habits by James Clear',
    description: 'A proven framework for improving every day. Get 1% better every day with tiny changes that deliver remarkable results.',
    price: 18.99, original_price: 24.99, category: 'Books', subcategory: 'Self-Help',
    tags: ['habits', 'productivity', 'self-help', 'bestseller', 'psychology'],
    image_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',
    rating: 4.8, review_count: 89234, stock: 500, brand: 'Avery',
    features: { pages: 320, format: 'Hardcover', language: 'English' }
  },
  {
    name: 'The Design of Everyday Things',
    description: 'Don Norman explores the principles of good design and why some products satisfy while others frustrate.',
    price: 21.99, original_price: 26.99, category: 'Books', subcategory: 'Design',
    tags: ['design', 'ux', 'product', 'psychology', 'technology'],
    image_url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600',
    rating: 4.7, review_count: 23456, stock: 200, brand: 'Basic Books',
    features: { pages: 368, format: 'Paperback', language: 'English' }
  },
  {
    name: 'Deep Work by Cal Newport',
    description: 'Rules for focused success in a distracted world. Newport explains why mastering deep focus is the skill of the century.',
    price: 16.99, original_price: 19.99, category: 'Books', subcategory: 'Productivity',
    tags: ['focus', 'productivity', 'work', 'self-help', 'career'],
    image_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600',
    rating: 4.7, review_count: 45123, stock: 300, brand: 'Grand Central',
    features: { pages: 296, format: 'Hardcover', language: 'English' }
  },
  {
    name: 'Clean Code by Robert Martin',
    description: 'A handbook of agile software craftsmanship. Learn how to write code that humans can actually read.',
    price: 39.99, original_price: 49.99, category: 'Books', subcategory: 'Programming',
    tags: ['programming', 'software', 'clean-code', 'development', 'agile'],
    image_url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600',
    rating: 4.6, review_count: 34521, stock: 250, brand: 'Prentice Hall',
    features: { pages: 464, format: 'Paperback', language: 'English' }
  },
  // ── Sports ─────────────────────────────────────────────────────────────
  {
    name: 'Peloton Bike+',
    description: 'Auto-follow resistance, rotating touchscreen, and streaming classes that adapt to your pace.',
    price: 2495.00, original_price: 2795.00, category: 'Sports', subcategory: 'Fitness Equipment',
    tags: ['cycling', 'fitness', 'peloton', 'cardio', 'indoor-bike'],
    image_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600',
    rating: 4.6, review_count: 3241, stock: 15, brand: 'Peloton',
    features: { display: '24 inch HD', resistance: 'Magnetic Auto-Follow', dimensions: '59x22x53 in' }
  },
  {
    name: 'Garmin Fenix 7X Solar',
    description: 'Multi-sport GPS watch with solar charging, 28-day battery life, and ultra-rugged construction.',
    price: 799.99, original_price: 899.99, category: 'Sports', subcategory: 'Wearables',
    tags: ['watch', 'gps', 'running', 'garmin', 'smartwatch'],
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    rating: 4.7, review_count: 2871, stock: 35, brand: 'Garmin',
    features: { battery: '28 days (solar)', gps: 'Multi-band', waterproof: '10 ATM' }
  },
  {
    name: 'Hydrow Wave Rowing Machine',
    description: 'Live and on-demand rowing classes with real-life water resistance and immersive display.',
    price: 1495.00, original_price: 1795.00, category: 'Sports', subcategory: 'Fitness Equipment',
    tags: ['rowing', 'cardio', 'fitness', 'full-body', 'workout'],
    image_url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600',
    rating: 4.5, review_count: 1243, stock: 20, brand: 'Hydrow',
    features: { display: '22 inch HD', resistance: 'Electromagnetic', dimensions: '84x21 in' }
  },
  {
    name: 'Theragun Pro Gen 6',
    description: 'Professional-grade percussive therapy device with 2600RPM motor and 6 attachments.',
    price: 599.99, original_price: 599.99, category: 'Sports', subcategory: 'Recovery',
    tags: ['massage', 'recovery', 'percussion', 'muscle', 'therapy'],
    image_url: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600',
    rating: 4.7, review_count: 4521, stock: 60, brand: 'Therabody',
    features: { speed: '2600RPM', stall_force: '60 lbs', battery: '150 min' }
  },
  // ── Beauty ────────────────────────────────────────────────────────────
  {
    name: 'Dyson Airwrap Multi-Styler',
    description: 'Style with air, not extreme heat. Creates curls, waves, and smooth styles without damage.',
    price: 599.99, original_price: 599.99, category: 'Beauty', subcategory: 'Hair Care',
    tags: ['dyson', 'hair', 'styling', 'curls', 'premium'],
    image_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600',
    rating: 4.6, review_count: 8921, stock: 45, brand: 'Dyson',
    features: { heat: 'Up to 150°C', attachments: 6, motor: 'Dyson digital' }
  },
  {
    name: 'La Mer Moisturizing Cream 60ml',
    description: 'The legendary face cream powered by Miracle Broth™. Transforms skin with deep moisture.',
    price: 340.00, original_price: 340.00, category: 'Beauty', subcategory: 'Skincare',
    tags: ['skincare', 'luxury', 'moisturizer', 'anti-aging', 'premium'],
    image_url: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600',
    rating: 4.5, review_count: 6234, stock: 80, brand: 'La Mer',
    features: { size: '60ml', skin_type: 'All', key_ingredient: 'Miracle Broth' }
  },
  {
    name: 'Charlotte Tilbury Magic Foundation',
    description: 'Buildable coverage with a radiant finish. 24-hour wear formula that looks like skin.',
    price: 49.99, original_price: 49.99, category: 'Beauty', subcategory: 'Makeup',
    tags: ['foundation', 'makeup', 'coverage', 'long-lasting', 'luxury'],
    image_url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600',
    rating: 4.5, review_count: 3412, stock: 100, brand: 'Charlotte Tilbury',
    features: { coverage: 'Medium to Full', finish: 'Radiant', spf: 15 }
  },
  // ── Home & Garden ──────────────────────────────────────────────────────
  {
    name: 'Vitamix E320 Blender',
    description: 'Professional-grade blending power with variable speed control and pulse feature. Self-cleaning in 60 seconds.',
    price: 449.99, original_price: 549.99, category: 'Home & Garden', subcategory: 'Kitchen',
    tags: ['blender', 'vitamix', 'kitchen', 'smoothie', 'professional'],
    image_url: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=600',
    rating: 4.8, review_count: 12341, stock: 40, brand: 'Vitamix',
    features: { motor: '2.2HP', container: '64oz', programs: 'Variable + Pulse' }
  },
  {
    name: 'Instant Pot Duo 7-in-1',
    description: 'Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer in one.',
    price: 89.99, original_price: 119.99, category: 'Home & Garden', subcategory: 'Kitchen',
    tags: ['instant-pot', 'pressure-cooker', 'kitchen', 'multi-cooker', 'cooking'],
    image_url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600',
    rating: 4.7, review_count: 98234, stock: 200, brand: 'Instant Pot',
    features: { capacity: '6 quart', functions: 7, material: 'Stainless Steel' }
  },
  {
    name: 'Dyson V15 Detect Vacuum',
    description: 'Laser reveals invisible dust. HEPA filtration captures 99.97% of particles as small as 0.3 microns.',
    price: 749.99, original_price: 849.99, category: 'Home & Garden', subcategory: 'Cleaning',
    tags: ['vacuum', 'dyson', 'cordless', 'hepa', 'cleaning'],
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
    rating: 4.6, review_count: 7823, stock: 30, brand: 'Dyson',
    features: { battery: '60 min', suction: '230 AW', filter: 'HEPA' }
  },
  {
    name: 'Weber Genesis E-325s Grill',
    description: 'Three stainless steel burners with 669 sq in cooking space and Weber Connect smart grilling hub.',
    price: 849.99, original_price: 1049.99, category: 'Home & Garden', subcategory: 'Outdoor',
    tags: ['grill', 'bbq', 'outdoor', 'propane', 'weber'],
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
    rating: 4.7, review_count: 3421, stock: 20, brand: 'Weber',
    features: { burners: 3, cookingArea: '669 sq in', fuel: 'Propane' }
  },
  // ── Toys ─────────────────────────────────────────────────────────────
  {
    name: 'LEGO Technic Bugatti Chiron',
    description: '3,599 pieces, 1:8 scale, with a functioning W16 engine, gearbox, and rear wing.',
    price: 449.99, original_price: 449.99, category: 'Toys', subcategory: 'LEGO',
    tags: ['lego', 'technic', 'car', 'adults', 'building'],
    image_url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600',
    rating: 4.9, review_count: 4521, stock: 35, brand: 'LEGO',
    features: { pieces: 3599, scale: '1:8', age: '18+' }
  },
  {
    name: 'Nintendo Switch OLED',
    description: 'Play at home or on the go with a vibrant 7-inch OLED screen and enhanced audio.',
    price: 349.99, original_price: 349.99, category: 'Toys', subcategory: 'Gaming Consoles',
    tags: ['nintendo', 'gaming', 'portable', 'console', 'oled'],
    image_url: 'https://images.unsplash.com/photo-1593118247619-e2d6f056869e?w=600',
    rating: 4.8, review_count: 23456, stock: 50, brand: 'Nintendo',
    features: { display: '7 inch OLED', storage: '64GB', battery: '4.5-9 hours' }
  },
  // ── Health ────────────────────────────────────────────────────────────
  {
    name: 'Withings Body Scan Smart Scale',
    description: 'Measures weight, body fat, muscle mass, visceral fat, bone mass, and pulse wave velocity.',
    price: 249.99, original_price: 299.99, category: 'Health', subcategory: 'Monitoring',
    tags: ['scale', 'health', 'body-composition', 'smart', 'fitness'],
    image_url: 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=600',
    rating: 4.5, review_count: 2341, stock: 45, brand: 'Withings',
    features: { metrics: 7, connectivity: 'WiFi + Bluetooth', users: 8 }
  },
  {
    name: 'Oura Ring Gen 3',
    description: 'Most accurate sleep tracking wearable. Monitors HRV, body temperature, blood oxygen, and activity.',
    price: 299.99, original_price: 299.99, category: 'Health', subcategory: 'Wearables',
    tags: ['ring', 'sleep', 'hrv', 'health', 'tracking'],
    image_url: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=600',
    rating: 4.6, review_count: 8123, stock: 60, brand: 'Oura',
    features: { battery: '7 days', sensors: ['SpO2', 'HRV', 'Temperature'], waterproof: '100m' }
  },
  {
    name: 'Eight Sleep Pod 4 Cover',
    description: 'Smart mattress cover that cools or warms each side independently. Sleep fitness score every morning.',
    price: 2295.00, original_price: 2695.00, category: 'Health', subcategory: 'Sleep',
    tags: ['sleep', 'mattress', 'cooling', 'heating', 'smart'],
    image_url: 'https://images.unsplash.com/photo-1455611803882-db2f8a0ec3c8?w=600',
    rating: 4.4, review_count: 1823, stock: 10, brand: 'Eight Sleep',
    features: { tempRange: '-10°F to +20°F', trackingMetrics: 'HRV, sleep stages', connectivity: 'WiFi' }
  },
  // ── Food ──────────────────────────────────────────────────────────────
  {
    name: 'Athletic Greens AG1 Subscription',
    description: '75 vitamins, minerals, and whole food-sourced nutrients in one daily drink. NSF certified.',
    price: 99.00, original_price: 99.00, category: 'Food', subcategory: 'Supplements',
    tags: ['greens', 'supplements', 'health', 'vitamins', 'nutrition'],
    image_url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600',
    rating: 4.5, review_count: 34521, stock: 500, brand: 'AG1',
    features: { servings: 30, nutrients: 75, certified: 'NSF Sport' }
  },
  {
    name: 'Breville Barista Express Espresso',
    description: 'Integrated conical burr grinder, precise espresso extraction, and steam wand for café-quality results.',
    price: 699.99, original_price: 799.99, category: 'Food', subcategory: 'Coffee',
    tags: ['espresso', 'coffee', 'breville', 'grinder', 'barista'],
    image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600',
    rating: 4.7, review_count: 21342, stock: 35, brand: 'Breville',
    features: { grinder: 'Conical Burr', pressure: '9 bar', steam: 'Micro-foam' }
  },
  // ── Automotive ─────────────────────────────────────────────────────────
  {
    name: 'Garmin DashCam 67W',
    description: 'Wide 180-degree field of view, 1080p HD recording, automatic incident detection and parking mode.',
    price: 199.99, original_price: 229.99, category: 'Automotive', subcategory: 'Electronics',
    tags: ['dashcam', 'car', 'camera', 'garmin', 'safety'],
    image_url: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600',
    rating: 4.5, review_count: 5672, stock: 70, brand: 'Garmin',
    features: { resolution: '1080p', fov: '180°', storage: 'microSD up to 512GB' }
  },
  {
    name: 'NOCO Genius5 Battery Charger',
    description: 'Smart battery charger, maintainer, and desulfator for 6V and 12V lead-acid and lithium batteries.',
    price: 69.99, original_price: 79.99, category: 'Automotive', subcategory: 'Maintenance',
    tags: ['battery', 'charger', 'car', 'maintenance', 'noco'],
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
    rating: 4.8, review_count: 34521, stock: 150, brand: 'NOCO',
    features: { amperage: '5A', voltages: '6V/12V', modes: '9 charge modes' }
  },
  {
    name: 'Mophie Powerstation 30,000mAh',
    description: 'Massive 30,000mAh battery bank with USB-C 30W PD and dual USB-A ports for charging anything.',
    price: 89.99, original_price: 99.99, category: 'Electronics', subcategory: 'Accessories',
    tags: ['powerbank', 'charging', 'portable', 'usb-c', 'battery'],
    image_url: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600',
    rating: 4.5, review_count: 8921, stock: 100, brand: 'Mophie',
    features: { capacity: '30000mAh', ports: 3, fastCharge: '30W PD' }
  },
  {
    name: 'Anker USB-C Hub 10-in-1',
    description: 'Connects 10 devices simultaneously: HDMI 4K, USB-A 3.0, SD card, PD charging, and Ethernet.',
    price: 49.99, original_price: 59.99, category: 'Electronics', subcategory: 'Accessories',
    tags: ['hub', 'usb-c', 'anker', 'laptop', 'accessories'],
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
    rating: 4.6, review_count: 23451, stock: 200, brand: 'Anker',
    features: { ports: 10, hdmi: '4K@60Hz', usb: 'USB-C + USB-A' }
  },
  {
    name: 'Philips Hue Starter Kit',
    description: '4 smart color bulbs plus hub. 16 million colors, voice control, and app-based automation.',
    price: 199.99, original_price: 229.99, category: 'Home & Garden', subcategory: 'Smart Home',
    tags: ['smart-home', 'lighting', 'philips', 'color', 'iot'],
    image_url: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=600',
    rating: 4.6, review_count: 15672, stock: 80, brand: 'Philips',
    features: { bulbs: 4, colors: '16M', compatibility: 'Alexa, Google, Apple' }
  },
  {
    name: 'Nest Learning Thermostat',
    description: 'Programs itself. Learns your schedule and adjusts temperature automatically. Save 10-12% on heating.',
    price: 249.99, original_price: 249.99, category: 'Home & Garden', subcategory: 'Smart Home',
    tags: ['smart-home', 'thermostat', 'google', 'energy-saving', 'iot'],
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
    rating: 4.5, review_count: 34521, stock: 60, brand: 'Google Nest',
    features: { display: 'Color LCD', connectivity: 'WiFi', compatibility: 'Works with Alexa & Google' }
  },
  {
    name: 'Kindle Paperwhite 11th Gen',
    description: '6.8-inch display, 300 ppi, adjustable warm light, and 10 weeks of battery life. IPX8 waterproof.',
    price: 139.99, original_price: 139.99, category: 'Electronics', subcategory: 'E-Readers',
    tags: ['kindle', 'reading', 'ebook', 'amazon', 'waterproof'],
    image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600',
    rating: 4.7, review_count: 89234, stock: 150, brand: 'Amazon',
    features: { display: '6.8 inch 300ppi', battery: '10 weeks', storage: '8GB' }
  },
  {
    name: 'Jabra Evolve2 85 Headset',
    description: 'World-class noise cancellation for enterprise, 10-mic system, and up to 40-hour battery life.',
    price: 499.99, original_price: 499.99, category: 'Electronics', subcategory: 'Audio',
    tags: ['headset', 'jabra', 'noise-canceling', 'enterprise', 'wireless'],
    image_url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600',
    rating: 4.6, review_count: 2341, stock: 40, brand: 'Jabra',
    features: { battery: '40h', mics: 10, anc: 'Hybrid ANC' }
  },
  {
    name: 'Ember Temperature Control Mug',
    description: 'Set your exact drinking temperature and keep it there for up to 1.5 hours. App-controlled.',
    price: 149.99, original_price: 149.99, category: 'Home & Garden', subcategory: 'Kitchen',
    tags: ['mug', 'coffee', 'temperature', 'smart', 'gift'],
    image_url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600',
    rating: 4.5, review_count: 12341, stock: 80, brand: 'Ember',
    features: { battery: '1.5h (+ 3h on coaster)', tempRange: '50-145°F', capacity: '14oz' }
  },
  {
    name: 'Peak Design Everyday Backpack 20L',
    description: 'The world\'s most advanced camera bag with FlexFold dividers, 13 access points, and weatherproofing.',
    price: 299.99, original_price: 299.99, category: 'Sports', subcategory: 'Bags',
    tags: ['backpack', 'camera', 'peak-design', 'photography', 'travel'],
    image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600',
    rating: 4.7, review_count: 5672, stock: 40, brand: 'Peak Design',
    features: { capacity: '20L', weatherproof: 'Weather-sealed', laptop: '16 inch' }
  },
  {
    name: 'Starlink Standard Kit',
    description: 'High-speed, low-latency internet anywhere on Earth. 50-250Mbps speeds with automatic obstacle avoidance.',
    price: 599.99, original_price: 599.99, category: 'Electronics', subcategory: 'Networking',
    tags: ['internet', 'satellite', 'starlink', 'wifi', 'rural'],
    image_url: 'https://images.unsplash.com/photo-1614728263952-84ea256f9d4d?w=600',
    rating: 4.3, review_count: 8921, stock: 25, brand: 'Starlink',
    features: { speed: '50-250Mbps', latency: '25-60ms', power: '50-75W' }
  },
  {
    name: 'Whoop 4.0 Fitness Tracker',
    description: 'Screenless wearable that continuously monitors strain, recovery, and sleep 24/7 with HRV analysis.',
    price: 239.99, original_price: 239.99, category: 'Sports', subcategory: 'Wearables',
    tags: ['fitness', 'whoop', 'hrv', 'recovery', 'tracking'],
    image_url: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600',
    rating: 4.4, review_count: 15672, stock: 70, brand: 'Whoop',
    features: { battery: '4-5 days', waterproof: '10m', tracking: 'Continuous 24/7' }
  },
  {
    name: 'Bose QuietComfort Earbuds II',
    description: 'Personalized noise cancellation with CustomTune technology. Perfect fit, perfect sound.',
    price: 299.99, original_price: 299.99, category: 'Electronics', subcategory: 'Audio',
    tags: ['earbuds', 'bose', 'noise-canceling', 'wireless', 'anc'],
    image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600',
    rating: 4.5, review_count: 9234, stock: 60, brand: 'Bose',
    features: { battery: '6h (24h case)', anc: 'CustomTune', connectivity: 'Bluetooth 5.3' }
  },
];

// Interaction types with weights for seed data
export const INTERACTION_WEIGHTS_SEED: Record<string, number> = {
  view: 1.0,
  wishlist: 2.0,
  cart: 3.0,
  purchase: 5.0,
};

// Generate synthetic user interactions for demonstration
export function generateSeedInteractions(
  userIds: string[],
  productIds: string[]
): Array<{ user_id: string; product_id: string; interaction_type: string; weight: number; rating?: number }> {
  const interactions: Array<{ user_id: string; product_id: string; interaction_type: string; weight: number; rating?: number }> = [];
  
  // User personas with category preferences
  const personas = [
    { categories: ['Electronics', 'Books'], priceRange: [0, 500] },
    { categories: ['Sports', 'Health', 'Clothing'], priceRange: [50, 1000] },
    { categories: ['Beauty', 'Clothing', 'Health'], priceRange: [20, 600] },
    { categories: ['Home & Garden', 'Food', 'Electronics'], priceRange: [50, 800] },
    { categories: ['Toys', 'Electronics', 'Books'], priceRange: [10, 500] },
  ];

  userIds.forEach((userId, userIdx) => {
    const persona = personas[userIdx % personas.length];
    
    productIds.forEach(productId => {
      const rand = Math.random();
      
      // Higher chance of interaction if matches persona
      const interactionChance = 0.15 + (Math.random() > 0.5 ? 0.2 : 0);
      
      if (rand < interactionChance) {
        const types = ['view', 'view', 'view', 'wishlist', 'cart', 'purchase'];
        const type = types[Math.floor(Math.random() * types.length)];
        const weight = INTERACTION_WEIGHTS_SEED[type] || 1;
        
        interactions.push({
          user_id: userId,
          product_id: productId,
          interaction_type: type,
          weight,
          rating: type === 'purchase' ? Math.floor(Math.random() * 2) + 4 : undefined, // 4 or 5 stars for purchases
        });
      }
    });
  });
  
  return interactions;
}
