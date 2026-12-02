/**
 * AJIO Express API backed by Supabase PostgreSQL.
 * The Supabase secret key is used only in this server-side file via server/database.js.
 */
require('dotenv').config();
const express = require('express');
const path = require('path');
const supabase = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Health check
app.get('/api/health', async (req, res) => {
    const { count, error } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

    if (error) {
        return res.status(500).json({ status: 'ERROR', database: 'Supabase', error: error.message });
    }
    res.json({ status: 'Connected to Supabase', database: 'Supabase PostgreSQL', productsInDb: count });
});

// Get products
app.get('/api/products', async (req, res) => {
    const { category, search } = req.query;
    let query = supabase.from('products').select('*').order('id', { ascending: true });

    if (category && category !== 'All') query = query.eq('category', category);
    if (search) {
        const term = `%${String(search).replace(/[%_]/g, '')}%`;
        query = query.or(`name.ilike.${term},brand.ilike.${term},category.ilike.${term}`);
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: 'Database query error: ' + error.message });
    res.json(data || []);
});

// Register / sign in user (simple contact-based upsert; not Supabase Auth)
app.post('/api/users/login', async (req, res) => {
    const { name, contact } = req.body || {};
    if (!name || !contact) return res.status(400).json({ error: 'Name and contact are required.' });

    const cleanName = String(name).trim();
    const cleanContact = String(contact).trim();

    const { data, error } = await supabase
        .from('users')
        .upsert({ name: cleanName, contact: cleanContact }, { onConflict: 'contact' })
        .select('id,name,contact,created_at')
        .single();

    if (error) return res.status(500).json({ error: 'Failed to save user: ' + error.message });
    res.json({ success: true, user: data });
});

// Create order
app.post('/api/orders', async (req, res) => {
    const {
        customerName, customerContact, shippingAddress, pincode,
        paymentMethod, items, totalAmount
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Shopping bag cannot be empty.' });
    }

    const orderCode = 'AJ' + Math.floor(100000 + Math.random() * 900000);
    const order = {
        order_code: orderCode,
        customer_name: customerName || 'Guest',
        customer_contact: customerContact || 'N/A',
        shipping_address: shippingAddress || 'Address not provided',
        pincode: pincode || '000000',
        payment_method: paymentMethod || 'UPI',
        items: items,
        total_amount: Number(totalAmount) || 0,
        status: 'Confirmed'
    };

    const { data, error } = await supabase
        .from('orders')
        .insert(order)
        .select('*')
        .single();

    if (error) return res.status(500).json({ error: 'Failed to save order to Supabase: ' + error.message });

    res.status(201).json({
        id: data.id,
        orderCode: data.order_code,
        customerName: data.customer_name,
        shippingAddress: data.shipping_address,
        pincode: data.pincode,
        paymentMethod: data.payment_method,
        totalAmount: data.total_amount,
        status: data.status
    });
});

// Fetch orders (same field names expected by existing storefront)
app.get('/api/orders', async (req, res) => {
    const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: 'Failed to load orders: ' + error.message });

    const orders = (data || []).map(row => ({
        ...row,
        items: Array.isArray(row.items) ? row.items : []
    }));
    res.json(orders);
});

// Frontend fallback
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
    console.log(`\n🚀 AJIO Full-Stack Server + Supabase running at http://localhost:${PORT}\n`);
});
