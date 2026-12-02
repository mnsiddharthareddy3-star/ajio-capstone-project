require('dotenv').config();
const supabase = require('./database');
const { INITIAL_PRODUCTS } = require('../src/data/products');

async function seedProducts() {
    const products = INITIAL_PRODUCTS.map(p => ({
        id: p.id,
        brand: p.brand,
        name: p.name,
        category: p.category,
        price: p.price,
        mrp: p.mrp,
        rating: p.rating,
        sizes: p.sizes,
        image: p.image,
        description: p.description || null
    }));

    const { data, error } = await supabase
        .from('products')
        .upsert(products, { onConflict: 'id' })
        .select('id');

    if (error) {
        console.error('❌ Product import failed:', error.message);
        process.exitCode = 1;
        return;
    }
    console.log(`✅ Imported/updated ${data.length} AJIO products in Supabase.`);
}
seedProducts();
