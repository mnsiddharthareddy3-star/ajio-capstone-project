// AJIO Storefront API Client Helper (served by the Express backend)
async function fetchProductsFromServer() {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('Failed to fetch products from Supabase API');
    return await response.json();
}
