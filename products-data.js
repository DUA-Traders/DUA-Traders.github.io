/**
 * DUA Traders — Centralized Product Catalog Data (25 Products)
 * Single source of truth for all product details, categories, brands, and specs.
 */
(function (global) {
    'use strict';

    const BUSINESS_INFO = {
        name: 'DUA Traders',
        tagline: 'Wholesale Food & Condiments Distributor',
        phoneDisplay: '0316 3043274',
        phoneTel: '03163043274',
        whatsappNumber: '923163043274',
        websiteUrl: 'https://dua-traders.github.io/'
    };

    const PRODUCTS = [
        {
            id: 1,
            name: 'Delish BBQ Sauce 4L',
            displayName: 'Delish BBQ Sauce 4L',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'BBQ Sauce', '4L Jug'],
            image: '1. Delish BBQ Sauce 4L.png',
            packSize: '4 Litres Commercial Jug',
            storage: 'Store in a cool, dry place. Reseal cap tightly after use.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '4L Commercial Jug',
            description: 'Rich, bold, and smoky Delish BBQ sauce crafted for commercial grilling, burger glazes, wings, wraps, and dipping stations.',
            features: [
                '4 Litres heavy-duty handle jug',
                'Rich smoky flavor profile',
                'Ideal for burgers, BBQ & dips'
            ]
        },
        {
            id: 2,
            name: 'Delish Chilli Garlic Sauce 4L',
            displayName: 'Delish Chilli Garlic Sauce 4L',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'Chilli Garlic', '4L Jug'],
            image: '2. Delish Chilli Garlic Sauce 4L.png',
            packSize: '4 Litres Commercial Jug',
            storage: 'Store in a cool, dry place. Refrigerate after opening if required.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'High Demand',
            description: 'Spicy red chillies blended with aromatic crushed garlic. High-yield commercial condiment for fries, rolls, shawarmas, and fast-food counters.',
            features: [
                '4 Litres commercial handle jug',
                'Balanced chilli & garlic blend',
                'Built for high-volume kitchens'
            ]
        },
        {
            id: 3,
            name: 'Delish Classic Mayonnaise 4L',
            displayName: 'Delish Classic Mayonnaise 4L',
            brand: 'Delish',
            category: 'Mayonnaise',
            tags: ['Mayonnaise', 'Sauces & Condiments', '4L Jug'],
            image: '3. Delish Classic Mayonnaise 4L.png',
            packSize: '4 Litres Commercial Jug',
            storage: 'Store in a cool, dry place. Refrigerate after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'Smooth & Creamy',
            description: 'Smooth classic mayonnaise providing consistent texture and spreadability for burgers, club sandwiches, shawarma wraps, and coleslaw dressings.',
            features: [
                '4 Litres commercial bottle',
                'Consistent thick emulsion',
                'Suited for burgers & sandwiches'
            ]
        },
        {
            id: 4,
            name: 'Delish Green Chili Souce 4L',
            displayName: 'Delish Green Chili Sauce 4L',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'Green Chilli', '4L Jug'],
            image: '4. Delish Green Chili Souce 4L.jpg',
            packSize: '4 Litres Commercial Jug',
            storage: 'Store in a cool, dry place. Reseal tightly after each pour.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'Extra Zesty',
            description: 'Zesty green chilli sauce crafted with green peppers for spicy dips, cooking bases, rolls, samosas, and continental starters.',
            features: [
                '4 Litres commercial jug',
                'Sharp green chilli kick',
                'Versatile for dips & cooking'
            ]
        },
        {
            id: 5,
            name: 'Delish Pizza Sauce  4L',
            displayName: 'Delish Pizza Sauce 4L (Commercial Jug)',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'Pizza Sauce', '4L Jug'],
            image: '5. Delish Pizza Sauce  4L.png',
            packSize: '4 Litres Commercial Jug',
            storage: 'Store in a cool, dry place. Refrigerate after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'Pizzeria Grade',
            description: 'Ripe tomatoes simmered with oregano, basil, and garlic in a sturdy 4-litre commercial jug tailored for busy pizzeria prep lines.',
            features: [
                '4 Litres heavy commercial jug',
                'Herb-infused tomato base',
                'Ready to spread on pizza dough'
            ]
        },
        {
            id: 6,
            name: 'Delish Pizza Sauce 4L',
            displayName: 'Delish Pizza Sauce 4L (Spout Pouch)',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'Pizza Sauce', 'Spout Pouch'],
            image: '6. Delish Pizza Sauce 4L.png',
            packSize: '4 Litres Spout Pouch',
            storage: 'Store in a cool, dry place. Refrigerate after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'Spout Refill Pouch',
            description: 'Convenient space-saving 4-litre spout pouch filled with herb-infused tomato pizza sauce for easy pouring and kitchen refills.',
            features: [
                '4 Litres flexible spout pouch',
                'Easy-pour mess-free dispense',
                'Compact commercial storage'
            ]
        },
        {
            id: 7,
            name: 'Delish Real Mayonnaise Sauce 4L',
            displayName: 'Delish Real Mayonnaise Sauce 4L',
            brand: 'Delish',
            category: 'Mayonnaise',
            tags: ['Mayonnaise', 'Sauces & Condiments', 'Spout Pouch'],
            image: '7. Delish Real Mayonnaise Sauce 4L.png',
            packSize: '4 Litres Spout Pouch',
            storage: 'Store in a cool, dry place. Refrigerate after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'Chef Choice',
            description: 'Rich real mayonnaise packed in a 4-litre refill spout pouch for high-yield burger dressing, garlic mayo dips, and sandwich spreads.',
            features: [
                '4 Litres spout refill pouch',
                'Rich creamy mouthfeel',
                'High-yield commercial formula'
            ]
        },
        {
            id: 8,
            name: 'Delish Soy Sauce 4L',
            displayName: 'Delish Soy Sauce 4L',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'Soy Sauce', '4L Jug'],
            image: '8. Delish Soy Sauce 4L.png',
            packSize: '4 Litres Commercial Jug',
            storage: 'Store in a cool, dry place away from direct sunlight.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'Savory Brew',
            description: 'Deep savory dark soy sauce in a 4-litre bulk jug for Chinese cuisine, stir-fries, fried rice, noodles, and meat marinades.',
            features: [
                '4 Litres commercial jug',
                'Rich savory umami profile',
                'Essential for Asian & fusion kitchens'
            ]
        },
        {
            id: 9,
            name: 'Delish Tomato Ketchup 4L',
            displayName: 'Delish Tomato Ketchup 4L',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'Tomato Ketchup', 'Spout Pouch'],
            image: '9. Delish Tomato Ketchup 4L.png',
            packSize: '4 Litres Spout Pouch',
            storage: 'Store in a cool, dry place. Refrigerate after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '4L Spout Pouch',
            description: 'Thick, tangy tomato ketchup made from ripe red tomatoes and spices in an economical 4-litre refill spout pouch.',
            features: [
                '4 Litres spout refill pouch',
                'Thick commercial consistency',
                'Economical dispenser refill'
            ]
        },
        {
            id: 10,
            name: 'Mozzarella Block with Stretchy Pizza and Fresh Garnishes',
            displayName: 'Mozzarella Cheese Block',
            brand: 'Commercial Dairy',
            category: 'Dairy & Cheese',
            tags: ['Dairy & Cheese', 'Mozzarella Cheese', 'Pizza Cheese'],
            image: '10. Mozzarella Block with Stretchy Pizza and Fresh Garnishes.png',
            packSize: 'Commercial Block',
            storage: 'Keep chilled or frozen as advised upon delivery.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'High Stretch',
            description: 'Commercial-grade mozzarella cheese block engineered for smooth melting, golden blistering, and long string pull on pizzas and baked dishes.',
            features: [
                'Solid commercial cheese block',
                'High melt & elastic string pull',
                'Slice, shred, or dice to order'
            ]
        },
        {
            id: 11,
            name: 'Pure Desi Ghee Tradition',
            displayName: 'Pure Traditional Desi Ghee',
            brand: 'Traditional Pure',
            category: 'Desi Ghee',
            tags: ['Desi Ghee', 'Dairy & Cheese'],
            image: '11. Pure Desi Ghee Tradition.png',
            packSize: 'Traditional Jar / Bulk Pack',
            storage: 'Keep tightly sealed in a cool, dry place.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '100% Pure',
            description: 'Traditional Pakistani pure desi ghee featuring granular danedaar texture and rich dairy aroma for restaurants, bakeries, and traditional dishes.',
            features: [
                '100% pure traditional desi ghee',
                'Rich aroma & granular texture',
                'Suited for cooking & sweets'
            ]
        },
        {
            id: 12,
            name: 'Thirty White Eggs in Kraft Carton',
            displayName: 'Thirty White Eggs in Kraft Carton',
            brand: 'Farm Fresh',
            category: 'Eggs',
            tags: ['Eggs', 'Poultry'],
            image: '12. Thirty White Eggs in Kraft Carton.png',
            packSize: '30 Eggs Tray / Carton',
            storage: 'Store in a cool place or refrigerate for extended freshness.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '30-Egg Tray',
            description: 'Fresh farm white eggs packed securely in protective 30-egg kraft trays for commercial kitchens, bakeries, hotels, and retail supply.',
            features: [
                '30 eggs per protective kraft tray',
                'Consistent commercial sizing',
                'Daily kitchen & bakery staple'
            ]
        },
        {
            id: 13,
            name: 'Vinegar Delish Vinegar 4L',
            displayName: 'Vinegar Delish Vinegar 4L',
            brand: 'Delish',
            category: 'Vinegar',
            tags: ['Vinegar', 'Kitchen Essentials'],
            image: '13. Vinegar Delish Vinegar 4L.png',
            packSize: '4 Litres Bottle',
            storage: 'Store tightly capped in a cool, dry storage area.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '4L Bulk Bottle',
            description: 'Multipurpose Delish 4-litre commercial liquid supply formulated for commercial kitchen utility, dishwashing, and grease removal.',
            features: [
                '4 Litres heavy-duty jug',
                'Multipurpose commercial utility',
                'Easy-grip handle container'
            ]
        },
        {
            id: 14,
            name: 'Ketchup Sachet Delish',
            displayName: 'Delish Tomato Ketchup Sachet',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'Tomato Ketchup', 'Sachets'],
            image: 'dua products/14. Ketchup Sachet Delish.webp',
            packSize: 'Single-Serve Bulk Sachet',
            storage: 'Store sealed cartons in a cool, dry place.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'Portion Sachets',
            description: 'Hygienic single-serve Delish Tomato Ketchup sachets for dine-in trays, takeaway boxes, burger meals, and food delivery operations.',
            features: [
                'Hygienic portion-control sachets',
                'Halal marked packaging',
                'Ideal for takeaway & delivery'
            ]
        },
        {
            id: 15,
            name: 'Chili garlic Sachet Delish',
            displayName: 'Delish Chilli Garlic Sauce Sachet',
            brand: 'Delish',
            category: 'Sauces & Condiments',
            tags: ['Sauces & Condiments', 'Chilli Garlic', 'Sachets'],
            image: 'dua products/15. Chili garlic Sachet Delish.jpg',
            packSize: 'Single-Serve Bulk Sachet',
            storage: 'Store sealed cartons in a cool, dry place.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: 'Takeaway Essential',
            description: 'Zesty Delish Chilli Garlic Sauce in convenient single-serve sachets, paired with fries, broast, rolls, and fast-food delivery orders.',
            features: [
                'Single-serve portion control',
                'Halal marked packaging',
                'Zero-waste takeaway service'
            ]
        },
        {
            id: 16,
            name: 'Cheese shredded mozzarella 2kg pouch Allana',
            displayName: 'Allana Shredded Mozzarella Cheese 2kg',
            brand: 'Allana',
            category: 'Dairy & Cheese',
            tags: ['Dairy & Cheese', 'Mozzarella Cheese', 'Pizza Cheese', 'Shredded Cheese'],
            image: 'dua products/16. Cheese shredded mozzarella 2kg pouch Allana.png',
            packSize: '2 kg Shredded Pouch',
            storage: 'Keep refrigerated at 2°C to 5°C.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '2 kg Shredded',
            description: 'Pre-shredded Allana Mozzarella Cheese in a 2 kg commercial pouch. Delivers excellent melting quality while saving prep labor in pizza and Italian kitchens.',
            features: [
                'Net Weight: 2 kg shredded pouch',
                'Ready-to-top pizza mozzarella',
                'Keep refrigerated at 2°C to 5°C'
            ]
        },
        {
            id: 17,
            name: 'Slice cheese yellow 2 kg pouch Allana',
            displayName: 'Allana Yellow Cheddar Cheese 2kg',
            brand: 'Allana',
            category: 'Dairy & Cheese',
            tags: ['Dairy & Cheese', 'Cheddar Cheese'],
            image: 'dua products/17. Slice cheese yellow 2 kg pouch Allana.png',
            packSize: '2 kg Commercial Block',
            storage: 'Keep refrigerated at 2°C to 5°C.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '2 kg Cheddar',
            description: 'Allana Yellow Cheddar Cheese (2 kg) with rich taste, smooth texture, and reliable melting quality for burgers, grilled sandwiches, sauces, and baking.',
            features: [
                'Net Weight: 2 kg commercial pack',
                'Smooth texture & great melt',
                'Keep refrigerated at 2°C to 5°C'
            ]
        },
        {
            id: 18,
            name: 'Olive Eatco',
            displayName: 'Eatco Pitted Black Olives 2840g',
            brand: 'Eatco',
            category: 'Toppings & Canned',
            tags: ['Toppings & Canned', 'Olives'],
            image: 'dua products/18. Olive Eatco.png',
            packSize: '2840g Tin (1250g Drained)',
            storage: 'Store unopened in a cool, dry place. Refrigerate in brine after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '2840g Tin',
            description: 'Eatco Pitted Black Olives in a commercial 2840g catering tin (1250g drained weight) with no added preservatives. Ready for pizzas, salads, and pastas.',
            features: [
                'Net Weight: 2840g | Drained: 1250g',
                'Pitted black olives, no preservatives',
                'Essential pizzeria & salad bar topping'
            ]
        },
        {
            id: 19,
            name: 'Sweet Corn Eatco',
            displayName: 'Eatco Sweet Corn Tin',
            brand: 'Eatco',
            category: 'Toppings & Canned',
            tags: ['Toppings & Canned', 'Sweet Corn'],
            image: 'dua products/19. Sweet Corn Eatco.png',
            packSize: '2500g / 380g Tin',
            storage: 'Store unopened in a cool, dry place. Refrigerate unused portion in a covered container.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '2500g / 380g',
            description: 'Naturally fresh, tender Eatco Sweet Corn kernels with no added preservatives. Available in commercial 2500g and 380g tins for pizzas, soups, and salads.',
            features: [
                'Available in 2500g & 380g tins',
                'Halal marked, no added preservatives',
                'Ideal for pizzas, soups & salads'
            ]
        },
        {
            id: 20,
            name: 'Double Concentrated Tomato Paste EATCO',
            displayName: 'Eatco Double Concentrated Tomato Paste 800g',
            brand: 'Eatco',
            category: 'Toppings & Canned',
            tags: ['Toppings & Canned', 'Sauces & Condiments', 'Tomato Paste'],
            image: 'dua products/20. Double Concentrated Tomato Paste EATCO.png',
            packSize: '800g Tin',
            storage: 'Store unopened in a cool, dry place. Refrigerate after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '800g Tin',
            description: 'Rich, 100% natural Eatco Double Concentrated Tomato Paste in an 800g tin. Provides deep red color and concentrated flavor for pizza bases, pastas, and curries.',
            features: [
                'Net Weight: 800g commercial tin',
                'Double concentrated rich paste',
                '100% natural tomato base'
            ]
        },
        {
            id: 21,
            name: 'Mushroom Eatco',
            displayName: 'Eatco Mushroom (Pieces & Stems) 2840g',
            brand: 'Eatco',
            category: 'Toppings & Canned',
            tags: ['Toppings & Canned', 'Mushrooms'],
            image: 'dua products/21. Mushroom Eatco.png',
            packSize: '2840g Tin (1250g Drained)',
            storage: 'Store unopened in a cool, dry place. Refrigerate unused portion after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '2840g Tin',
            description: 'Eatco Mushroom Pieces & Stems in a commercial 2840g tin (1250g drained weight). Consistent cut and firm texture for pizzas, steaks, pastas, and soups.',
            features: [
                'Net Weight: 2840g | Drained: 1250g',
                'Pre-cut pieces & stems',
                'Ready for pizza, pasta & steaks'
            ]
        },
        {
            id: 22,
            name: 'Jalapeno Eatco',
            displayName: 'Eatco Green Pepper Sliced Jalapeno 400g',
            brand: 'Eatco',
            category: 'Toppings & Canned',
            tags: ['Toppings & Canned', 'Jalapeños'],
            image: 'dua products/22. Jalapeno Eatco.png',
            packSize: '400g Tin',
            storage: 'Store unopened in a cool, dry place. Refrigerate after opening.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '400g Tin',
            description: 'Crisp Eatco Sliced Green Pepper Jalapenos in a 400g tin. Adds signature spicy tang to pizzas, zinger burgers, nachos, loaded fries, and salads.',
            features: [
                'Net Weight: 400g tin',
                'Pre-sliced green jalapeños',
                'Perfect for pizza, burgers & nachos'
            ]
        },
        {
            id: 23,
            name: 'Diced Mozzarella Cheese Eatco',
            displayName: 'Eatco Diced Mozzarella Cheese 1kg',
            brand: 'Eatco',
            category: 'Dairy & Cheese',
            tags: ['Dairy & Cheese', 'Mozzarella Cheese', 'Pizza Cheese', 'Diced Cheese'],
            image: 'dua products/23. Diced Mozzarella Cheese Eatco.png',
            packSize: '1 kg Frozen Pouch',
            storage: 'Keep frozen at -18°C.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '1 kg Frozen',
            description: 'Eatco Processed Diced Mozzarella Cheese in a 1 kg frozen pouch. Uniformly diced cubes deliver even melt and coverage across pizzas, burgers, pasta, and bakes.',
            features: [
                'Net Weight: 1 kg frozen pouch',
                'Pre-diced cubes for even melt',
                'Keep frozen at -18°C'
            ]
        },
        {
            id: 24,
            name: 'Pizza Cheese Eatco',
            displayName: 'Eatco Pizza Cheese 1kg',
            brand: 'Eatco',
            category: 'Dairy & Cheese',
            tags: ['Dairy & Cheese', 'Pizza Cheese', 'Shredded Cheese'],
            image: 'dua products/24. Pizza Cheese Eatco.png',
            packSize: '1 kg Frozen Pouch',
            storage: 'Keep frozen at -18°C.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '1 kg Frozen',
            description: 'Eatco Processed Shredded Pizza Cheese (1 kg) formulated for smooth melt and generous stretch on commercial pizzas, sandwiches, pasta, and baked dishes.',
            features: [
                'Net Weight: 1 kg frozen pouch',
                'Strong stretch & clean browning',
                'Keep frozen at -18°C'
            ]
        },
        {
            id: 25,
            name: 'Verona Pizza Cheese Achha',
            displayName: 'Achha Verona Shredded Pizza Cheese 2kg',
            brand: 'Achha',
            category: 'Dairy & Cheese',
            tags: ['Dairy & Cheese', 'Pizza Cheese', 'Shredded Cheese'],
            image: 'dua products/25. Verona Pizza Cheese Achha.png',
            packSize: '2 kg Shredded Pouch',
            storage: 'Keep refrigerated or frozen as directed.',
            availability: 'In Stock — Bulk & Retail',
            priceLabel: 'Contact for Wholesale Price',
            badge: '2 kg Shredded',
            description: 'Achha Verona Shredded Dairy Analogue Cheese in a 2 kg commercial pouch. Built for cost-effective pizzerias and fast-food kitchens seeking great melt and stretch.',
            features: [
                'Net Weight: 2 kg shredded pouch',
                'Excellent melt & pizza stretch',
                'Commercial value pack'
            ]
        }
    ];

    /**
     * Primary categories derived from actual catalog items
     */
    const PRIMARY_CATEGORIES = [
        'All',
        'Sauces & Condiments',
        'Mayonnaise',
        'Dairy & Cheese',
        'Toppings & Canned',
        'Desi Ghee',
        'Eggs',
        'Vinegar'
    ];

    /**
     * Specialty / Sub-category filters supported by actual product tags
     */
    const SPECIALTY_FILTERS = [
        { key: 'Mozzarella Cheese', label: 'Mozzarella Cheese' },
        { key: 'Pizza Cheese', label: 'Pizza Cheese' },
        { key: 'Shredded Cheese', label: 'Shredded Cheese' },
        { key: 'Diced Cheese', label: 'Diced Cheese' },
        { key: 'Mushrooms', label: 'Mushrooms' },
        { key: 'Jalapeños', label: 'Jalapeños' },
        { key: 'Olives', label: 'Olives' },
        { key: 'Sweet Corn', label: 'Sweet Corn' },
        { key: 'Sachets', label: 'Portion Sachets' }
    ];

    function matchesCategoryOrTag(product, filterValue) {
        if (!filterValue || filterValue === 'All') return true;
        if (PRIMARY_CATEGORIES.indexOf(filterValue) !== -1) {
            return product.category === filterValue;
        }
        if (product.category === filterValue) return true;
        if (Array.isArray(product.tags) && product.tags.includes(filterValue)) return true;
        return false;
    }

    function getCategoryCount(filterValue) {
        if (!filterValue || filterValue === 'All') return PRODUCTS.length;
        return PRODUCTS.filter(function (p) {
            return matchesCategoryOrTag(p, filterValue);
        }).length;
    }

    function getUniqueBrands() {
        const seen = new Set();
        const brands = [];
        PRODUCTS.forEach(function (p) {
            if (p.brand && !seen.has(p.brand)) {
                seen.add(p.brand);
                brands.push(p.brand);
            }
        });
        return brands;
    }

    global.DUA_CATALOG = {
        business: BUSINESS_INFO,
        products: PRODUCTS,
        primaryCategories: PRIMARY_CATEGORIES,
        specialtyFilters: SPECIALTY_FILTERS,
        matchesCategoryOrTag: matchesCategoryOrTag,
        getCategoryCount: getCategoryCount,
        getUniqueBrands: getUniqueBrands
    };
})(window);
