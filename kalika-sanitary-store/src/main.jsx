import React, { useEffect, useMemo, useRef, useState, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import { Search, ShoppingBag, UserRound, Menu, X, Phone, MessageCircle, MapPin, Droplets, ShieldCheck, Truck, Star, Plus, Minus, Trash2, LogOut, LayoutDashboard, Package, Users, ChevronRight, ArrowRight, Bath, Wrench, Mail, Lock, Heart, CheckCircle2, Download, Tag, Building2, ImagePlus, FileText } from 'lucide-react';
import { supabase, isConfigured } from './supabase';
import './style.css';

const C = createContext(null); const useApp = () => useContext(C);
const env = (k, f = '') => import.meta.env[k] || f;
const defaultSettings = { showLoginButton: false, showSearchButton: true, showCartButton: true, showHomeHeading: true, showProducts: true, showOffers: true, showProfessionalServices: true };
const demoProducts = [
    { id: 'd1', sku: 'KS-DEMO-001', quality: 'Premium ceramic', name: 'Premium Ceramic Wash Basin', category: 'Wash Basins', price: 2499, description: 'Elegant white ceramic basin for a clean, modern bathroom.', image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=85', featured: true, in_stock: true },
    { id: 'd2', sku: 'KS-DEMO-002', quality: 'Premium finish', name: 'Modern One-Piece Western Toilet', category: 'Toilets', price: 8999, description: 'Contemporary design with a smooth, easy-clean finish.', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=85', featured: true },
    { id: 'd3', sku: 'KS-DEMO-003', quality: 'Chrome finish', name: 'Chrome Basin Mixer Tap', category: 'Faucets & Taps', price: 1599, description: 'Durable chrome finish mixer tap with a premium look.', image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=85', featured: true },
    { id: 'd4', sku: 'KS-DEMO-004', quality: 'Standard', name: 'Rainfall Shower Set', category: 'Showers', price: 3299, description: 'Refreshing shower experience with a sleek chrome finish.', image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=85' },
    { id: 'd5', sku: 'KS-DEMO-005', quality: 'Standard', name: 'Bathroom Accessory Set', category: 'Accessories', price: 1199, description: 'A coordinated set to keep your bathroom organised.', image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=85' },
    { id: 'd6', sku: 'KS-DEMO-006', quality: 'Standard', name: 'PVC Plumbing Pipe', category: 'Pipes & Fittings', price: 299, description: 'Reliable plumbing pipe for home installations.', image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=85' }
];
const demoPlumbers = [];
const demoOffers = [{ id: 'o1', title: 'Bathroom Makeover Sale', subtitle: 'Upgrade your bathroom with stylish essentials.', discount_text: 'SPECIAL STORE OFFERS', code: 'KALIKA10', active: true, image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=85' }, { id: 'o2', title: 'Everything for a Better Bathroom', subtitle: 'Ask us about bundle pricing on selected fittings.', discount_text: 'VALUE COMBOS', code: 'BUNDLE', active: true, image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85' }];
const defaultLegalPages = {
    returns: {
        slug: 'returns',
        title: 'Returns & warranty policy',
        content: '## Returns and exchanges\nEligible products may be requested for return within 7 days of purchase. The item must be unused, in its original packaging, and accompanied by the purchase invoice. Customized products and certain hygiene-sensitive products are not returnable. Contact the store before bringing an item back so eligibility and next steps can be confirmed.\n\n## Damaged or incorrect products\nReport damage or an incorrect item within 48 hours of delivery, with clear photos and the purchase details. The store will inspect the issue and confirm whether repair, replacement or refund is appropriate.\n\n## Warranty\nWarranty coverage and duration depend on the product and its manufacturer. Where offered, it generally covers manufacturing or functional defects. Misuse, physical damage, improper installation and normal wear are generally excluded. Please retain the invoice and check the product/manufacturer warranty terms; the store can help with warranty enquiries.'
    },
    privacy: {
        slug: 'privacy',
        title: 'Privacy policy',
        content: '## Information we handle\nIf you create an account, Supabase authentication stores your verified phone number and account details. When an order is received or confirmed by WhatsApp/phone, authorized store administrators may record your name, phone number, delivery address, selected products and order total to manage the request.\n\n## Cart, address and location\nYour cart and typed delivery address are saved in this browser’s local storage to support your shopping session. The site requests device location only after you choose “Use my current location”. Location/address details are included in a WhatsApp message only when you choose to open WhatsApp for checkout.\n\n## Payments and third parties\nThis website does not collect card, bank or UPI payment credentials. WhatsApp and Google Maps are external services that open only when you choose their links; their own privacy policies apply once you use them.\n\n## Use, access and retention\nInformation is used to respond to enquiries, manage customer accounts and fulfil store requests. Access to customer records and orders is restricted by database policies to the customer and authorized store administrators. We retain information only as needed for these purposes and applicable accounting or legal requirements. To ask about your information or request deletion, contact the store; requests may be limited by legal obligations.'
    }
};
function money(n) { return '₹' + Number(n || 0).toLocaleString('en-IN') }
function waLink(text, phone = env('VITE_STORE_WHATSAPP', '918477992808')) { return `https://wa.me/${String(phone).replace(/\D/g, '')}?text=${encodeURIComponent(text)}` }
function mapsLink(location) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}` }
const pageSeo = {
    home: ['Kalika Sanitary Store | Sanitary Ware & Bathroom Fittings in Hapur', 'Shop sanitary ware, toilets, taps, showers and plumbing accessories at Kalika Sanitary Store in Hapur.'],
    shop: ['Shop Sanitary Ware & Bathroom Fittings | Kalika Sanitary Store', 'Browse bathrooms fittings, toilets, taps, showers and plumbing products in Hapur.'],
    cart: ['Your Cart | Kalika Sanitary Store', 'Review your selected sanitary ware and bathroom fitting products before WhatsApp checkout.'],
    plumbers: ['Find Plumbers & Local Services in Hapur | Kalika Sanitary Store', 'Find verified local plumber, interior and property services available in Hapur.'],
    about: ['About Kalika Sanitary Store | Hapur', 'Learn about Kalika Sanitary Store, your local sanitary ware and bathroom fitting store in Hapur.'],
    account: ['My Account | Kalika Sanitary Store', 'Manage your Kalika Sanitary Store account and orders.'],
    admin: ['Admin Dashboard | Kalika Sanitary Store', 'Kalika Sanitary Store management dashboard.'],
    returns: ['Returns & Warranty Policy | Kalika Sanitary Store', 'Read return, damaged product and manufacturer warranty information.'],
    privacy: ['Privacy Policy | Kalika Sanitary Store', 'Learn how Kalika Sanitary Store handles customer information.']
};
function App() {
    const [session, setSession] = useState(null), [profile, setProfile] = useState(null), [products, setProducts] = useState(demoProducts), [plumbers, setPlumbers] = useState(demoPlumbers), [offers, setOffers] = useState(demoOffers), [coupons, setCoupons] = useState([]), [settings, setSettings] = useState(defaultSettings), [cart, setCart] = useState(() => { try { const saved = JSON.parse(localStorage.getItem('kalika-cart') || '[]'); return Array.isArray(saved) ? saved : [] } catch { return [] } }), [deliveryAddress, setDeliveryAddress] = useState(() => localStorage.getItem('kalika-delivery-address') || ''), [locating, setLocating] = useState(false), [page, setPage] = useState('home'), [query, setQuery] = useState(''), [category, setCategory] = useState('All'), [menu, setMenu] = useState(false), [authOpen, setAuthOpen] = useState(false), [authMode, setAuthMode] = useState('login'), [notice, setNotice] = useState(''), [showCartAction, setShowCartAction] = useState(false), [busy, setBusy] = useState(false), [orders, setOrders] = useState([]), [distance, setDistance] = useState('1'), [couponCode, setCouponCode] = useState(''), [appliedCoupon, setAppliedCoupon] = useState(null);
    const [legalPages, setLegalPages] = useState([]), [legalPagesLoaded, setLegalPagesLoaded] = useState(false), [legalPagesError, setLegalPagesError] = useState('');
    const isAdmin = profile?.app_metadata?.role === 'admin';
    useEffect(() => { localStorage.setItem('kalika-cart', JSON.stringify(cart)) }, [cart]);
    useEffect(() => { localStorage.setItem('kalika-delivery-address', deliveryAddress) }, [deliveryAddress]);
    useEffect(() => {
        const [title, description] = pageSeo[page] || pageSeo.home;
        document.title = title;
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute('content', description);
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            document.head.appendChild(canonical);
        }
        const siteUrl = String(import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '');
        canonical.setAttribute('href', siteUrl || window.location.origin + '/');
    }, [page]);
    useEffect(() => { if (!isConfigured) return; supabase.auth.getSession().then(({ data }) => setSession(data.session)); const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s)); return () => subscription.unsubscribe() }, []);
    useEffect(() => { if (!session) { setProfile(null); return } setProfile(session.user); }, [session]);
    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('store-hide-login', !settings.showLoginButton);
        root.classList.toggle('store-hide-search', !settings.showSearchButton);
        root.classList.toggle('store-hide-cart', !settings.showCartButton);
    }, [settings]);
    const load = async () => {
        if (!isConfigured) return;
        const [p, l, o, c, s, policies] = await Promise.all([
            supabase.from('products').select('*').order('created_at', { ascending: false }),
            supabase.from('plumbers').select('*').order('name'),
            supabase.from('offers').select('*').order('created_at', { ascending: false }),
            supabase.from('coupons').select('*').order('expires_at'),
            supabase.from('storefront_settings').select('settings').eq('id', 'storefront').maybeSingle(),
            supabase.from('legal_pages').select('slug,title,content').order('slug')
        ]);
        if (policies.error) {
            setLegalPagesLoaded(true);
            setLegalPagesError(policies.error.message);
            notify(`Could not load policy pages: ${policies.error.message}`);
        } else {
            setLegalPages(policies.data || []);
            setLegalPagesLoaded(true);
            setLegalPagesError('');
        }
        const failed = [p, l, o, c, s].find(result => result.error);
        if (failed) { notify(`Could not load store data: ${failed.error.message}`); return }
        if (p.data) setProducts(p.data);
        if (l.data) setPlumbers(l.data);
        if (o.data) setOffers(o.data);
        if (c.data) setCoupons(c.data);
        if (s.data?.settings) setSettings({ ...defaultSettings, ...s.data.settings });
    };
    useEffect(() => { load() }, [session]);
    const notify = (s, options = {}) => { setNotice(s); setShowCartAction(Boolean(options.showCart)); setTimeout(() => { setNotice(''); setShowCartAction(false) }, 3500) };
    const add = (p) => { const found = cart.find(x => x.id === p.id); const nextQuantity = found ? found.qty + 1 : 1; setCart(old => { const existing = old.find(x => x.id === p.id); return existing ? old.map(x => x.id === p.id ? { ...x, qty: x.qty + 1 } : x) : [...old, { ...p, qty: 1 }] }); notify(found ? `${p.name} quantity updated to ${nextQuantity} in your cart.` : `${p.name} added to your cart (1 item).`, { showCart: true }) };
    const updateSettings = async updates => { const next = { ...settings, ...updates }; const { error } = await supabase.from('storefront_settings').upsert({ id: 'storefront', settings: next }); if (error) { notify(`Could not update storefront settings: ${error.message}`); return } setSettings(next); notify('Storefront settings updated.') };
    const changeQty = (id, d) => setCart(old => old.map(x => x.id === id ? { ...x, qty: Math.max(1, x.qty + d) } : x));
    const remove = (id) => setCart(old => old.filter(x => x.id !== id));
    const total = cart.reduce((s, x) => s + x.price * x.qty, 0), count = cart.reduce((s, x) => s + x.qty, 0);
    const distanceValue = Number(distance);
    const deliveryFee = !Number.isFinite(distanceValue) || distanceValue <= 0 || distanceValue > 5 ? null : distanceValue <= 1 ? 0 : distanceValue <= 2 ? 50 : 150;
    const couponCurrent = appliedCoupon && appliedCoupon.active && total >= Number(appliedCoupon.minimum_order || 0) && new Date(`${appliedCoupon.expires_at}T23:59:59`) >= new Date();
    const appliedDiscount = couponCurrent ? Math.min(total, appliedCoupon.discount_type === 'percent' ? total * Number(appliedCoupon.discount_value) / 100 : Number(appliedCoupon.discount_value)) : 0;
    const payable = total - appliedDiscount + (deliveryFee || 0);
    const filtered = useMemo(() => products.filter(p => p.active !== false && (category === 'All' || p.category === category) && (`${p.name} ${p.category} ${p.sku || ''} ${p.quality || ''}`.toLowerCase().includes(query.toLowerCase()))), [products, category, query]);
    const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];
    const useCurrentLocation = () => {
        if (!navigator.geolocation) { notify('Location is not supported by this browser. Enter your delivery address instead.'); return }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(({ coords }) => {
            setDeliveryAddress(`${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`);
            setLocating(false);
            notify('Your current location was added as the delivery location.');
        }, error => {
            setLocating(false);
            const message = error.code === error.PERMISSION_DENIED
                ? 'Location permission was denied. Enter your delivery address instead.'
                : error.code === error.TIMEOUT
                    ? 'Could not get your location in time. Try again or enter your address.'
                    : 'Could not get your location. Enter your delivery address instead.';
            notify(message);
        }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
    };
    const orderText = () => `Hello Kalika Sanitary Store! I would like to place an order:\n\n${cart.map(x => `${x.name}${x.quality ? ` (${x.quality})` : ''} · ID: ${x.sku || x.id} x ${x.qty} — ${money(x.price * x.qty)}`).join('\n')}\n\nItems: ${money(total)}${appliedDiscount ? `\nCoupon ${appliedCoupon.code}: -${money(appliedDiscount)}` : ''}\nDelivery (${distance} km): ${deliveryFee === null ? 'Not available' : deliveryFee ? money(deliveryFee) : 'Free'}\nTotal: ${money(payable)}\nName: ${session?.user?.user_metadata?.full_name || ''}\nDelivery address/location: ${deliveryAddress.trim()}\nMap: ${mapsLink(deliveryAddress.trim())}\nPlease confirm availability and delivery.`;
    const checkout = async () => {
        if (!cart.length || deliveryFee === null || busy) return;
        if (!deliveryAddress.trim()) { notify('Enter your delivery address or use your current location before checkout.'); return }
        const phone = env('VITE_STORE_WHATSAPP', '918477992808');
        if (!phone || phone.includes('XXXXXXXX')) { notify('Set VITE_STORE_WHATSAPP in Netlify environment variables first.'); return }
        setBusy(true);
        const popup = window.open(waLink(orderText(), phone), '_blank');
        if (!popup) { setBusy(false); notify('Allow pop-ups to open WhatsApp. Your cart is unchanged.'); return }
        popup.opener = null;
        setCart([]);
        setAppliedCoupon(null);
        setCouponCode('');
        notify('WhatsApp opened. Your cart has been cleared.');
        try {
            if (isConfigured && session) {
                const { error } = await supabase.from('orders').insert({ user_id: session.user.id, items: cart.map(x => ({ product_id: x.id, sku: x.sku || null, quality: x.quality || '', name: x.name, qty: x.qty, unit_price: x.price })), subtotal: total, delivery_fee: deliveryFee, discount: appliedDiscount, total: payable, customer_name: session.user.user_metadata?.full_name || '', customer_phone: session.user.phone || '', delivery_address: deliveryAddress.trim(), status: 'whatsapp_pending' });
                if (error) notify(`WhatsApp opened, but the order record could not be saved: ${error.message}`);
            }
        } catch (error) {
            notify(`WhatsApp opened, but the order record could not be saved: ${error instanceof Error ? error.message : 'Unexpected error'}`);
        } finally {
            setBusy(false);
        }
    };
    const applyCoupon = () => { const coupon = coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.active && new Date(`${c.expires_at}T23:59:59`) >= new Date()); if (!coupon) { notify('Coupon is invalid, inactive, or expired.'); setAppliedCoupon(null); return } if (total < Number(coupon.minimum_order || 0)) { notify(`Minimum order for this coupon is ${money(coupon.minimum_order)}.`); return } setAppliedCoupon(coupon); notify(`Coupon ${coupon.code} applied.`) };
    const value = { session, profile, isAdmin, products, plumbers, offers, coupons, settings, updateSettings, legalPages, setLegalPages, legalPagesLoaded, setLegalPagesLoaded, legalPagesError, setLegalPagesError, cart, setCart, deliveryAddress, setDeliveryAddress, locating, useCurrentLocation, page, setPage, notify, add, changeQty, remove, total, count, orders, setOrders, load, busy, setBusy, setAuthOpen, setAuthMode, distance, setDistance, deliveryFee, couponCode, setCouponCode, appliedCoupon, setAppliedCoupon, appliedDiscount, payable, applyCoupon };
    return <C.Provider value={value}><div className="app"><div className="topbar"><div className="wrap topinner"><span><MapPin size={14} />{env('VITE_STORE_ADDRESS', 'Swarg Asharm Road near Railway line Hapur')}</span><span className="topright"><Phone size={14} />{env('VITE_STORE_PHONE', '+91 8477992808')}</span></div></div><header className="header"><div className="wrap nav"><button className="mobilemenu iconbtn" onClick={() => setMenu(!menu)} aria-label="Toggle menu">{menu ? <X /> : <Menu />}</button><button className="brand" onClick={() => setPage('home')}><img src="/kalika-logo.png" /><span><b>KALIKA</b><small>SANITARY STORE</small></span></button><nav className={menu ? 'navlinks show' : 'navlinks'}><button onClick={() => { setPage('home'); setMenu(false) }}>Home</button><button onClick={() => { setPage('shop'); setMenu(false) }}>Shop</button><button onClick={() => { setPage('plumbers'); setMenu(false) }}>Find a Plumber</button><button onClick={() => { setPage('about'); setMenu(false) }}>About Us</button></nav><div className="navactions"><button className="iconbtn" onClick={() => setPage('shop')} aria-label="Search"><Search /></button><button className="iconbtn cartbtn" onClick={() => setPage('cart')} aria-label="Cart"><ShoppingBag /><i>{count}</i></button>{session ? <button className="account" onClick={() => setPage(isAdmin ? 'admin' : 'account')}><UserRound size={17} /><span>Account</span></button> : <button className="login" onClick={() => setAuthOpen(true)}>Login / Sign up</button>}</div></div></header>
        {page === 'home' && <Home />}{page === 'shop' && <Shop filtered={filtered} categories={categories} category={category} setCategory={setCategory} query={query} setQuery={setQuery} />}{page === 'cart' && <Cart checkout={checkout} />}{page === 'plumbers' && <Plumbers />}{page === 'about' && <About />}{page === 'returns' && <PolicyPage type="returns" />}{page === 'privacy' && <PolicyPage type="privacy" />}{page === 'account' && <Account />}{page === 'admin' && <Admin />}
        <Footer /><a className="floatwa" href={waLink('Hello Kalika Sanitary Store, I need assistance.')} target="_blank" rel="noreferrer"><MessageCircle /> <span>Chat with us</span></a>{notice && <div className="toast"><CheckCircle2 size={18} /><span>{notice}</span>{showCartAction && <button className="toastCartLink" onClick={() => { setNotice(''); setShowCartAction(false); setPage('cart') }}>Go to cart <ArrowRight size={14} /></button>}</div>}{authOpen && <AuthModal close={() => setAuthOpen(false)} mode={authMode} setMode={setAuthMode} />}</div></C.Provider>
}
function Home() {
    const { products, offers, setPage, settings } = useApp();
    const activeOffers = offers.filter(offer => offer.active !== false);
    const adFallbacks = [
        { title: 'Bathroom upgrade', subtitle: 'Basin, tap and shower fittings for a fresh new look.', discount_text: 'BATHROOM ESSENTIALS', image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1000&q=85' },
        { title: 'Find your perfect tap', subtitle: 'Explore stylish and reliable taps for every room.', discount_text: 'TAPS & MIXERS', image: 'https://images.unsplash.com/photo-1604709177225-055f99402ea3?auto=format&fit=crop&w=1000&q=85' },
        { title: 'Build it right', subtitle: 'Ask us about pipes and fittings for your project.', discount_text: 'PIPES & FITTINGS', image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=1000&q=85' },
        { title: 'Drainage that works', subtitle: 'Get help choosing drainage and plumbing essentials.', discount_text: 'DRAINAGE SOLUTIONS', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85' }
    ];
    const adBanners = [...activeOffers.slice(0, 4), ...adFallbacks.slice(0, Math.max(0, 4 - activeOffers.length))];
    const tickerItems = activeOffers.length
        ? activeOffers.map(offer => `${offer.discount_text || 'STORE OFFER'} · ${offer.title}${offer.subtitle ? ` — ${offer.subtitle}` : ''}`)
        : ['Ask us about bathroom combos', 'Pipes and fittings for your project', 'Talk to us about drainage solutions'];
    return <>
        <section className="hero"><div className="wrap heroGrid"><div className="heroText"><span className="eyebrow"><Droplets size={15} /> BETTER HOME. BETTER LIFE.</span>{settings.showHomeHeading && <h1>Make every space<br /><em>feel beautiful.</em></h1>}<p>Discover quality sanitary ware, bathroom fittings and plumbing essentials for your home.</p><div className="heroBtns"><button className="primary" onClick={() => setPage('shop')}>Explore Products <ArrowRight size={17} /></button><button className="secondary" onClick={() => setPage('plumbers')}>Find a Plumber</button></div><div className="trust"><span><ShieldCheck /> Quality products</span><span><Truck /> Helpful service</span><span><Star /> Trusted store</span></div></div><div className="heroImage"><img src="https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=90" /><div className="heroBadge"><b>Quality</b><small>for every home</small></div></div></div></section>
        <section className="promoStrip"><div className="wrap promoInner"><span><Truck /> HOME DELIVERY · WITHIN 5 KM</span><b>Free up to 1 km · ₹50 up to 2 km · ₹150 up to 5 km.</b><button onClick={() => window.open(waLink('Hello Kalika Sanitary Store, please confirm home delivery availability and charges for my address.'), '_blank', 'noopener,noreferrer')}>Delivery details <ArrowRight size={15} /></button></div></section>
        <section className="wrap benefits"><div><ShieldCheck /><span><b>Quality you can trust</b><small>Carefully selected products</small></span></div><div><Truck /><span><b>Personal assistance</b><small>We help you choose right</small></span></div><div><MessageCircle /><span><b>Easy WhatsApp orders</b><small>Quick order confirmation</small></span></div><div><Wrench /><span><b>Plumber connections</b><small>Find local professionals</small></span></div></section>
        <HouseWaterFlow />
        {settings.showOffers && <>
            <section className="offerTicker" aria-label="Current offers">
                <span className="tickerLabel"><Tag size={15} /> OFFERS</span>
                <div className="tickerViewport"><div className="tickerTrack">
                    {[...tickerItems, ...tickerItems].map((item, index) => <span className="tickerItem" key={`${index}-${item}`}><i />{item}</span>)}
                </div></div>
            </section>
            <section className="section wrap offersSection">
                <div className="sectionHead"><div><span className="eyebrow">LIMITED-TIME DEALS</span><h2>Offers made for your home</h2><p>Thoughtful combos for bathrooms, kitchens and plumbing projects. Ask us for current product availability and a quote.</p></div></div>
                <div className="comboGrid">
                    <article className="comboCard comboBathroom" style={{ backgroundImage: "linear-gradient(90deg,rgba(5,35,69,.94),rgba(5,35,69,.42)),url('https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1000&q=85')" }}>
                        <span className="comboKicker"><Bath size={15} /> COMPLETE THE BATHROOM</span><h3>Bathroom Refresh Combo</h3><p>Basin + tap + shower fittings</p>
                        <button onClick={() => window.open(waLink('Hello Kalika Sanitary Store, please suggest a bathroom refresh combo with a basin, tap and shower fittings. Share available products and a quote.'), '_blank', 'noopener,noreferrer')}>Ask for this combo <ArrowRight size={15} /></button>
                    </article>
                    <article className="comboCard comboKitchen" style={{ backgroundImage: "linear-gradient(90deg,rgba(5,35,69,.94),rgba(5,35,69,.42)),url('https://images.unsplash.com/photo-1604709177225-055f99402ea3?auto=format&fit=crop&w=1000&q=85')" }}>
                        <span className="comboKicker"><Droplets size={15} /> MADE FOR YOUR KITCHEN</span><h3>Kitchen Water Combo</h3><p>Sink tap + connectors + pipe fittings</p>
                        <button onClick={() => window.open(waLink('Hello Kalika Sanitary Store, please suggest a kitchen water combo with a sink tap, connectors and pipe fittings. Share available products and a quote.'), '_blank', 'noopener,noreferrer')}>Ask for this combo <ArrowRight size={15} /></button>
                    </article>
                    <article className="comboCard comboDrainage" style={{ backgroundImage: "linear-gradient(90deg,rgba(5,35,69,.94),rgba(5,35,69,.42)),url('https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=1000&q=85')" }}>
                        <span className="comboKicker"><Wrench size={15} /> PLAN YOUR PIPEWORK</span><h3>Pipe & Drainage Combo</h3><p>Supply pipes + joints + drainage essentials</p>
                        <button onClick={() => window.open(waLink('Hello Kalika Sanitary Store, I need a pipe and drainage combo for my home project. Please help me choose the right pipes, joints and drainage essentials.'), '_blank', 'noopener,noreferrer')}>Ask for this combo <ArrowRight size={15} /></button>
                    </article>
                </div>
            </section>
            <section className="section wrap adSection">
                <div className="sectionHead"><div><span className="eyebrow">KALIKA STORE</span><h2>Ideas for every home project</h2><p>Explore featured products and ask our team what suits your space.</p></div></div>
                <div className="adBannerGrid">{adBanners.map((banner, index) => <article className={`adBanner adBanner${index + 1}`} key={`${banner.title}-${index}`} style={{ backgroundImage: `linear-gradient(90deg,rgba(4,31,59,.86),rgba(4,31,59,.16)),url('${banner.image || adFallbacks[index].image}')` }}>
                    <span>{banner.discount_text || 'KALIKA SANITARY STORE'}</span><h3>{banner.title}</h3><p>{banner.subtitle || 'Ask our team for details and availability.'}</p>
                    <button onClick={() => window.open(waLink(`Hello Kalika Sanitary Store, I am interested in ${banner.title}. Please share details and current availability.`), '_blank', 'noopener,noreferrer')}>Explore <ArrowRight size={14} /></button>
                </article>)}</div>
            </section>
        </>}
        {settings.showProducts && <section className="section wrap"><div className="sectionHead"><div><span className="eyebrow">OUR COLLECTION</span><h2>Shop popular products</h2><p>Thoughtful essentials for your bathroom and home.</p></div><button className="textlink" onClick={() => setPage('shop')}>View all products <ArrowRight size={16} /></button></div><div className="productGrid">{products.filter(p => p.featured && p.active !== false).slice(0, 4).map(p => <ProductCard key={p.id} p={p} />)}</div></section>}
        {settings.showProfessionalServices && <section className="plumberCta"><div className="wrap ctaInner"><div><span className="eyebrow light">NEED INSTALLATION HELP?</span><h2>Find the right plumber<br />for your home.</h2><p>Local professional contacts are available to everyone.</p></div><button className="whitebtn" onClick={() => setPage('plumbers')}>Explore professionals <ArrowRight size={17} /></button></div></section>}
        <section className="section wrap"><div className="sectionHead centered"><div><span className="eyebrow">THE KALIKA PROMISE</span><h2>Good products. Helpful people.</h2><p>We make it easier to choose the right fittings for your space.</p></div></div><div className="promiseGrid"><div><span>01</span><h3>Right choices</h3><p>Explore practical options for different spaces and budgets.</p></div><div><span>02</span><h3>Simple ordering</h3><p>Send your selected items directly to us on WhatsApp.</p></div><div><span>03</span><h3>Local support</h3><p>Find plumber contact details and discuss your requirements.</p></div></div></section>
    </>;
}
function HouseWaterFlow() {
    return <section className="waterJourney">
        <div className="wrap">
            <div className="waterJourneyHead">
                <span className="eyebrow"><Droplets size={15} /> SMART WATER. HEALTHY HOME.</span>
                <h2>Follow the water through your home</h2>
                <p>From the incoming supply to your taps, and safely away through the drain.</p>
            </div>
            <div className="waterDiagram">
                <svg className="houseWaterSvg" viewBox="0 0 1100 560" role="img" aria-labelledby="waterDiagramTitle waterDiagramDesc">
                    <title id="waterDiagramTitle">How water supply and drainage work in a house</title>
                    <desc id="waterDiagramDesc">Water enters from the municipal supply, fills an underground tank, is pumped into the rooftop tank, flows to kitchen and bathroom taps and shower, then wastewater exits through the drainage pipe.</desc>
                    <defs>
                        <linearGradient id="tankWater" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#80ddff" /><stop offset="1" stopColor="#21a7e4" /></linearGradient>
                        <linearGradient id="wallShade" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#edf5fa" /></linearGradient>
                    </defs>
                    <path className="groundLine" d="M25 450H1060" />

                    <g className="diagramTag" transform="translate(30 255)">
                        <rect width="138" height="34" rx="17" /><text x="69" y="22" textAnchor="middle">CITY WATER SUPPLY</text>
                    </g>
                    <path className="pipeBase supplyPipe" d="M25 410H113V366" />
                    <path className="flowLine" d="M25 410H113V366" />
                    <g className="undergroundTank">
                        <path d="M76 365h155v79H76z" />
                        <path className="tankWaterFill" d="M81 397h145v42H81z" />
                        <path className="tankWave" d="M82 397q16-8 32 0t32 0t32 0t32 0t32 0" />
                        <text x="153" y="425" textAnchor="middle">UNDERGROUND</text>
                        <text x="153" y="439" textAnchor="middle">WATER TANK</text>
                    </g>
                    <g className="pumpUnit" transform="translate(255 377)">
                        <rect width="70" height="69" rx="12" />
                        <circle cx="35" cy="31" r="17" />
                        <path d="M30 20l15 11-15 11z" />
                        <text x="35" y="61" textAnchor="middle">PUMP</text>
                    </g>
                    <path className="pipeBase supplyPipe" d="M231 410H255M325 410V135H720" />
                    <path className="flowLine pumpFlow" d="M231 410H255M325 410V135H720" />

                    <path className="houseWall" d="M370 185L660 57l300 128v264H370z" />
                    <path className="roofLine" d="M345 190L660 48l315 142" />
                    <path className="houseFloor" d="M370 316H960M650 190V448M810 190V316" />
                    <path className="houseGround" d="M350 450H980" />
                    <g className="roomLabel"><text x="500" y="214">KITCHEN</text><text x="710" y="214">BATHROOM</text><text x="865" y="214">SHOWER</text><text x="730" y="343">BATHROOM</text></g>

                    <g className="roofTank" transform="translate(720 61)">
                        <path d="M0 13q0-12 12-12h92q12 0 12 12v67q0 11-12 11H12Q0 91 0 80z" />
                        <path className="roofWaterFill" d="M4 48h108v31q0 8-9 8H13q-9 0-9-8z" />
                        <path className="tankWave" d="M5 48q13-7 26 0t26 0t26 0t26 0" />
                        <text x="58" y="31" textAnchor="middle">ROOFTOP</text><text x="58" y="43" textAnchor="middle">STORAGE TANK</text>
                    </g>
                    <path className="pipeBase supplyPipe" d="M800 152V181H842V383" />
                    <path className="flowLine gravityFlow" d="M800 152V181H842V383" />
                    <path className="pipeBase supplyPipe" d="M842 245H530M842 245H714M842 245H894M842 382H714" />
                    <path className="flowLine branchFlow" d="M842 245H530M842 245H714M842 245H894M842 382H714" />

                    <g className="fixture kitchenFixture" transform="translate(492 245)">
                        <path d="M0 0h67v13q0 16-16 16H16Q0 29 0 13zM20 0v-9q0-12 12-12h8" />
                        <path className="waterDrop" d="M41 8q-8 10 0 13q8-3 0-13z" />
                    </g>
                    <g className="fixture basinFixture" transform="translate(684 245)">
                        <path d="M0 0h60v11q0 16-14 16H14Q0 27 0 11zM18 0v-8q0-12 12-12h6" />
                        <path className="waterDrop" d="M38 7q-8 10 0 13q8-3 0-13z" />
                    </g>
                    <g className="fixture showerFixture" transform="translate(874 236)">
                        <path d="M0 12q0-27 27-27h6M28-15v10M22-5h19M24 0l-2 6M33 0l-1 6M42 0l-1 6" />
                        <path className="waterDrop" d="M22 12q-6 8 0 10q6-2 0-10zM34 12q-6 8 0 10q6-2 0-10zM44 12q-6 8 0 10q6-2 0-10z" />
                    </g>
                    <g className="fixture lowerBasin" transform="translate(684 379)">
                        <path d="M0 0h60v10q0 15-14 15H14Q0 25 0 10zM18 0v-8q0-12 12-12h6" />
                        <path className="waterDrop" d="M38 7q-8 10 0 13q8-3 0-13z" />
                    </g>

                    <path className="drainBase" d="M525 274V478H1030M714 272V478M894 267V478M714 404V478" />
                    <path className="drainFlow" d="M525 274V478H1030M714 272V478M894 267V478M714 404V478" />
                    <g className="drainOutlet" transform="translate(1012 461)">
                        <path d="M0 17h45M7 17V4h31v13M12 4v-9h21v9" />
                        <path d="M13 10h19M13 14h19" />
                    </g>
                    <g className="diagramTag" transform="translate(875 505)">
                        <rect width="176" height="34" rx="17" /><text x="88" y="22" textAnchor="middle">WASTEWATER TO DRAIN</text>
                    </g>

                    <g className="flowCallout" transform="translate(48 310)"><circle r="14" /><text y="4" textAnchor="middle">1</text><text className="calloutText" x="22" y="4">Supply enters</text></g>
                    <g className="flowCallout" transform="translate(332 171)"><circle r="14" /><text y="4" textAnchor="middle">2</text><text className="calloutText" x="22" y="4">Pump sends water up</text></g>
                    <g className="flowCallout" transform="translate(846 83)"><circle r="14" /><text y="4" textAnchor="middle">3</text><text className="calloutText" x="22" y="4">Stored overhead</text></g>
                </svg>
            </div>
            <div className="waterSteps">
                <div><span>01</span><b>Supply & storage</b><p>Incoming water is stored safely in a ground-level tank.</p></div>
                <div><span>02</span><b>Pump to the roof</b><p>A motor pumps water up to the overhead tank.</p></div>
                <div><span>03</span><b>Flow to every tap</b><p>Pipes distribute water to the kitchen, basin and shower.</p></div>
                <div><span>04</span><b>Drain it right</b><p>Used water flows through separate waste pipes to the drain.</p></div>
            </div>
            <p className="waterJourneyNote"><Wrench size={15} /> Need pipes, fittings or help with a plumbing project? <button onClick={() => window.open(waLink('Hello Kalika Sanitary Store, I need help with home water supply, pipe fittings or drainage solutions.'), '_blank', 'noopener,noreferrer')}>Talk to our team <ArrowRight size={14} /></button></p>
        </div>
    </section>;
}
function ProductCard({ p }) {
    const { add, cart } = useApp();
    const available = p.in_stock !== false;
    const cartQuantity = cart.find(item => item.id === p.id)?.qty || 0;
    return <article className="product">
        <div className="productImg">
            <img src={p.image || 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=800&q=80'} alt={p.name} />
            {p.featured && <span className="tag">POPULAR</span>}
            <span className={available ? 'stockTag' : 'stockTag unavailable'}>{available ? 'IN STOCK' : 'OUT OF STOCK'}</span>
            {cartQuantity > 0 && <span className="inCartBadge">In cart: {cartQuantity}</span>}
            {available && <button className="quickadd" onClick={() => add(p)} aria-label={'Add ' + p.name}><Plus /></button>}
        </div>
        <div className="productInfo">
            <small>{p.category}</small><h3>{p.name}</h3>
            <div className="productIdentity">{p.sku && <span>ID: {p.sku}</span>}{p.quality && <span>{p.quality}</span>}</div>
            <div className="price">{money(p.price)}</div>
            <button className="addBtn" disabled={!available} onClick={() => add(p)}>
                {available ? <>Add to cart <ShoppingBag size={15} />{cartQuantity > 0 && <span className="addBtnCount">{cartQuantity} in cart</span>}</> : 'Currently unavailable'}
            </button>
        </div>
    </article>;
}
function Shop({ filtered, categories, category, setCategory, query, setQuery }) { return <main className="wrap page"><div className="pageTitle"><span className="eyebrow">KALIKA COLLECTION</span><h1>Shop all products</h1><p>Find sanitary ware and fittings for your space.</p></div><div className="shopTools"><div className="searchbox"><Search /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products, quality or ID..." /></div><div className="chips">{categories.map(c => <button className={category === c ? 'chip active' : 'chip'} key={c} onClick={() => setCategory(c)}>{c}</button>)}</div></div>{filtered.length ? <div className="productGrid">{filtered.map(p => <ProductCard key={p.id} p={p} />)}</div> : <div className="empty"><Package /><h3>No products found</h3><p>Try another search or category.</p></div>}</main> }
function Cart({ checkout }) {
    const { cart, total, changeQty, remove, setPage, distance, setDistance, deliveryAddress, setDeliveryAddress, locating, useCurrentLocation, deliveryFee, couponCode, setCouponCode, appliedCoupon, setAppliedCoupon, appliedDiscount, payable, applyCoupon, busy } = useApp();
    return <main className="wrap page">
        <div className="pageTitle"><span className="eyebrow">YOUR SELECTION</span><h1>Shopping cart</h1><p>Review your items before sending your order.</p></div>
        {!cart.length ? <div className="empty"><ShoppingBag /><h3>Your cart is empty</h3><p>Explore our collection and add products you like.</p><button className="primary" onClick={() => setPage('shop')}>Browse products</button></div>
            : <div className="cartLayout">
                <div className="cartItems">{cart.map(x => <div className="cartItem" key={x.id}><img src={x.image} alt="" /><div className="cartItemInfo"><b>{x.name}</b><small>{x.category}</small><small>ID: {x.sku || x.id}{x.quality ? ` · ${x.quality}` : ''}</small><strong>{money(x.price)}</strong></div><div className="qty"><button aria-label="Decrease quantity" onClick={() => changeQty(x.id, -1)}><Minus /></button><b>{x.qty}</b><button aria-label="Increase quantity" onClick={() => changeQty(x.id, 1)}><Plus /></button></div><button className="remove" aria-label={`Remove ${x.name}`} onClick={() => remove(x.id)}><Trash2 /></button></div>)}</div>
                <aside className="summary">
                    <h3>Order summary</h3>
                    <div><span>Items ({cart.reduce((a, x) => a + x.qty, 0)})</span><b>{money(total)}</b></div>
                    <label className="deliveryChoice addressChoice">Delivery address / location<textarea required value={deliveryAddress} onChange={event => setDeliveryAddress(event.target.value)} placeholder="Enter your full delivery address" /></label>
                    <button className="locationButton" type="button" disabled={locating} onClick={useCurrentLocation}><MapPin size={16} />{locating ? 'Getting location…' : 'Use my current location'}</button>
                    <small className="locationNote">Your location is requested only when you tap the button. It is included with your WhatsApp order.</small>
                    <label className="deliveryChoice">Delivery distance (km)<input type="number" min="0.1" max="10" step="0.1" value={distance} onChange={e => setDistance(e.target.value)} /></label>
                    <div><span>Delivery charge</span><b>{deliveryFee === null ? 'Not available' : deliveryFee ? money(deliveryFee) : 'Free'}</b></div>
                    <div className="couponEntry"><input aria-label="Coupon code" value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Enter coupon code" /><button onClick={applyCoupon}>Apply</button></div>
                    {appliedCoupon && <div><span>{appliedCoupon.code} discount</span><b>-{money(appliedDiscount)} <button className="clearCoupon" onClick={() => setAppliedCoupon(null)}>Remove</button></b></div>}
                    <hr /><div className="grand"><span>Estimated total</span><b>{money(payable)}</b></div>
                    <p>{deliveryFee === null ? 'Delivery is currently available only within 5 km.' : 'Final availability, delivery and payment details will be confirmed by our store team.'}</p>
                    <button className="whatsappBtn" disabled={deliveryFee === null || busy} onClick={checkout}><MessageCircle /> {busy ? 'Opening WhatsApp…' : 'Order on WhatsApp'}</button>
                    <small className="secureNote"><ShieldCheck /> Your cart clears after WhatsApp opens; tap Send there to place the enquiry.</small>
                </aside>
            </div>}
    </main>;
}
function Plumbers() {
    const { plumbers } = useApp();
    const [filter, setFilter] = useState('all');
    const visible = plumbers.filter(p => p.service_type === filter || filter === 'all');
    const labels = { plumber: 'Plumber', interior: 'Interior designer', property_dealer: 'Property dealer' };
    return <main className="wrap page">
        <div className="pageTitle"><span className="eyebrow">LOCAL PROFESSIONALS</span><h1>Local experts for your home</h1><p>Plumbers, interior professionals and property dealers, verified by the store.</p></div>
        <div className="chips serviceFilters">{['all', 'plumber', 'interior', 'property_dealer'].map(type => <button key={type} className={filter === type ? 'chip active' : 'chip'} onClick={() => setFilter(type)}>{type === 'all' ? 'All services' : labels[type]}</button>)}</div>
        {visible.length ? <div className="plumberGrid">{visible.map(p => <article className="plumberCard" key={p.id}><div className="plumbIcon">{p.service_type === 'property_dealer' ? <Building2 /> : p.service_type === 'interior' ? <Heart /> : <Wrench />}</div><div><h3>{p.name}</h3><span className="plumbSpec">{labels[p.service_type] || 'Plumbing services'} · {p.speciality || 'Local service'}</span></div><p><MapPin /> {p.area || 'Service area not specified'}</p>{p.rating > 0 && <p><Star /> {Number(p.rating).toFixed(1)} / 5</p>}{p.reviews && <blockquote className="professionalReview">“{p.reviews}”</blockquote>}<p>{p.experience || 'Contact the store for experience details.'}</p>{p.phone && <div className="plumberActions"><a href={`tel:${p.phone}`}><Phone /> Call</a><a href={waLink(`Hello ${p.name}, I found your contact on Kalika Sanitary Store. I need ${labels[p.service_type]?.toLowerCase() || 'professional'} service.`, p.phone)} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a></div>}</article>)}</div> : <div className="empty"><Wrench /><h3>No professionals listed yet</h3><p>Our store team will add verified local service contacts here.</p></div>}
    </main>;
}
function About() { return <main className="wrap page aboutPage"><span className="eyebrow">ABOUT KALIKA</span><h1>Better Home. Better Life.</h1><p>Kalika Sanitary Store helps customers discover sanitary ware, bathroom fittings and plumbing essentials. Browse products, build your cart and send your enquiry directly to our store on WhatsApp.</p><div className="aboutCards"><div><Droplets /><h3>Sanitary essentials</h3><p>Products for modern bathrooms and homes.</p></div><div><Heart /><h3>Customer first</h3><p>Friendly support to help you make informed choices.</p></div><div><Wrench /><h3>Local connections</h3><p>Plumbers, interior professionals and property dealers can be contacted without signing in.</p></div></div><section className="builderContact"><span className="eyebrow">BUILDERS & HOME PROJECTS</span><h2>Planning a new home or renovation?</h2><p>Contact our store for sanitary product selections, builder enquiries and local professional connections.</p><a className="primary" href={waLink('Hello Kalika Sanitary Store, I am a builder / planning a home project. Please contact me about product and project requirements.')} target="_blank" rel="noreferrer"><MessageCircle /> Contact our team</a><p className="aboutContact"><Phone /> {env('VITE_STORE_PHONE', '+91 8477992808')} <span>·</span> <MapPin /> {env('VITE_STORE_ADDRESS', 'Swarg Asharm Road near Railway line Hapur')}</p></section></main> }
function PolicyPage({ type }) {
    const { legalPages, legalPagesLoaded, legalPagesError } = useApp();
    const phone = env('VITE_STORE_PHONE', '+91 8477992808');
    const isPrivacy = type === 'privacy';
    const policy = isConfigured
        ? legalPagesLoaded ? legalPages.find(record => record.slug === type) : null
        : defaultLegalPages[type];
    const headingContent = content => content.split(/\n\s*\n/).filter(block => block.trim()).map((block, index) => {
        const heading = block.match(/^##\s+(.+)\n([\s\S]*)$/);
        if (heading) return <section key={index}><h2>{heading[1]}</h2><p>{heading[2]}</p></section>;
        if (block.startsWith('## ')) return <section key={index}><h2>{block.slice(3)}</h2></section>;
        return <section key={index}><p>{block}</p></section>;
    });
    return <main className="wrap page policyPage">
        <div className="pageTitle"><span className="eyebrow">{isPrivacy ? 'YOUR INFORMATION' : 'PURCHASE SUPPORT'}</span><h1>{policy?.title || (isPrivacy ? 'Privacy policy' : 'Returns & warranty policy')}</h1><p>For questions, contact Kalika Sanitary Store at <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>.</p></div>
        {!isConfigured ? <div className="policyContent">{headingContent(defaultLegalPages[type].content)}</div>
            : !legalPagesLoaded ? <div className="empty"><p>Loading policy…</p></div>
                : legalPagesError ? <div className="empty"><p>Policy content could not be loaded. Please contact the store.</p></div>
                    : policy ? <div className="policyContent">{headingContent(policy.content)}</div>
                        : <div className="empty"><p>This policy is not currently published.</p></div>}
    </main>;
}
function Footer() { const { setPage } = useApp(); const phone = env('VITE_STORE_PHONE', '+91 8477992808'); const address = env('VITE_STORE_ADDRESS', 'Swarg Asharm Road near Railway line Hapur'); return <footer className="footer"><div className="wrap footerGrid"><div className="footerBrand"><div className="brand footerLogo"><img src="/kalika-logo.png" /><span><b>KALIKA</b><small>SANITARY STORE</small></span></div><p>Quality sanitary ware and bathroom essentials for better homes.</p></div><div><h4>Explore</h4><button onClick={() => setPage('shop')}>Shop products</button><button onClick={() => setPage('plumbers')}>Find a plumber</button><button onClick={() => setPage('about')}>About us</button><button onClick={() => setPage('returns')}>Returns & warranty</button><button onClick={() => setPage('privacy')}>Privacy policy</button></div><div><h4>Contact</h4><a className="footerContactLink" href={`tel:${phone.replace(/[^\d+]/g, '')}`}><Phone /> {phone}</a><a className="footerContactLink" href={mapsLink(address)} target="_blank" rel="noreferrer"><MapPin /> {address}</a><a href={waLink('Hello Kalika Sanitary Store!')} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp us</a></div></div><div className="wrap copyright">© {new Date().getFullYear()} Kalika Sanitary Store. All rights reserved.</div></footer> }
function AuthModal({ close, mode, setMode }) {
    const { notify, setPage } = useApp();
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loginMethod, setLoginMethod] = useState('phone');
    const [otpSent, setOtpSent] = useState(false);
    const [busy, setBusy] = useState(false);
    const fullPhone = `+91${phone.replace(/\D/g, '').slice(-10)}`;

    const requestOtp = async event => {
        event.preventDefault();
        if (!isConfigured) { notify('Configure Supabase and enable Phone OTP/SMS first. See README.md'); return }
        if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, '').slice(-10))) { notify('Enter a valid 10-digit Indian mobile number.'); return }
        if (mode === 'signup' && !name.trim()) { notify('Enter your name to continue.'); return }
        setBusy(true);
        const { error } = await supabase.auth.signInWithOtp({ phone: fullPhone, options: { shouldCreateUser: mode === 'signup', data: { full_name: name.trim() } } });
        setBusy(false);
        if (error) { notify(error.message); return }
        setOtpSent(true);
        notify(`Verification code sent to ${fullPhone}.`);
    };

    const verifyOtp = async event => {
        event.preventDefault();
        if (!/^\d{6}$/.test(otp)) { notify('Enter the 6-digit verification code.'); return }
        setBusy(true);
        const { data, error } = await supabase.auth.verifyOtp({ phone: fullPhone, token: otp, type: 'sms' });
        if (error) { setBusy(false); notify(error.message); return }
        const displayName = name.trim() || data.user.user_metadata?.full_name || 'Customer';
        if (mode === 'signup' && name.trim()) {
            const { error: metadataError } = await supabase.auth.updateUser({ data: { full_name: displayName } });
            if (metadataError) { setBusy(false); notify(`Verified, but profile update failed: ${metadataError.message}`); return }
        }
        const { error: profileError } = await supabase.from('customer_profiles').upsert({ id: data.user.id, full_name: displayName, phone: fullPhone, updated_at: new Date().toISOString() }, { onConflict: 'id' });
        setBusy(false);
        if (profileError) { notify(`Mobile verified, but customer profile could not be saved: ${profileError.message}`); return }
        notify('Mobile number verified. Welcome!');
        close();
    };

    const signInAdmin = async event => {
        event.preventDefault();
        if (!isConfigured) { notify('Configure Supabase first. See README.md'); return }
        setBusy(true);
        try {
            const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
            if (error) { notify(`Admin sign-in failed: ${error.message}`); return }
            if (data.user?.app_metadata?.role !== 'admin') {
                const { error: signOutError } = await supabase.auth.signOut();
                if (signOutError) { notify(`This account is not an admin, and sign-out failed: ${signOutError.message}`); return }
                notify('This account does not have admin access. Assign the admin role in Supabase first.');
                return;
            }
            setPage('admin');
            notify('Admin signed in.');
            close();
        } catch (error) {
            notify(`Admin sign-in failed: ${error instanceof Error ? error.message : 'Unexpected error'}`);
        } finally {
            setBusy(false);
        }
    };

    const changeMode = nextMode => {
        setMode(nextMode);
        setOtpSent(false);
        setOtp('');
    };

    return <div className="modalShade" onClick={close}>
        <div className="modal" onClick={event => event.stopPropagation()}>
            <button className="modalClose" onClick={close} aria-label="Close"><X /></button>
            <div className="modalIcon">{loginMethod === 'admin' ? <Lock /> : <Phone />}</div>
            <h2>{loginMethod === 'admin' ? 'Admin sign in' : otpSent ? 'Verify your mobile' : mode === 'login' ? 'Login with mobile OTP' : 'Create your account'}</h2>
            <p>{loginMethod === 'admin'
                ? 'Use the email and password of an account assigned the admin role in Supabase.'
                : otpSent ? `Enter the SMS code sent to ${fullPhone}.` : 'We will send a one-time verification code to your Indian mobile number.'}</p>
            {loginMethod === 'admin' ? <form onSubmit={signInAdmin}>
                <label>Email address<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} /></label>
                <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></label>
                <button className="primary full" disabled={busy}>{busy ? 'Signing in...' : 'Sign in as admin'} <Lock size={16} /></button>
                <button type="button" className="secondary full" disabled={busy} onClick={() => setLoginMethod('phone')}>Back to mobile login</button>
            </form> : <>
                {!otpSent ? <form onSubmit={requestOtp}>
                    {mode === 'signup' && <label>Full name<input required maxLength="100" value={name} onChange={event => setName(event.target.value)} placeholder="Your name" /></label>}
                    <label>Mobile number<input type="tel" inputMode="numeric" autoComplete="tel-national" maxLength="10" required value={phone} onChange={event => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" /></label>
                    <button className="primary full" disabled={busy}>{busy ? 'Sending code...' : 'Send OTP'} <ArrowRight /></button>
                </form> : <form onSubmit={verifyOtp}>
                    <label>6-digit OTP<input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength="6" required value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter verification code" /></label>
                    <button className="primary full" disabled={busy}>{busy ? 'Verifying...' : 'Verify and continue'} <ShieldCheck /></button>
                    <button type="button" className="secondary full" disabled={busy} onClick={() => { setOtpSent(false); setOtp('') }}>Change mobile number</button>
                </form>}
                <div className="switchAuth">{mode === 'login' ? "New to Kalika?" : 'Already registered?'} <button onClick={() => changeMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'Create account' : 'Login'}</button></div>
                {mode === 'login' && <div className="adminLoginLink"><button type="button" onClick={() => setLoginMethod('admin')}><Lock size={14} /> Admin login with email</button></div>}
            </>}
        </div>
    </div>;
}
function Account() { const { session, setPage } = useApp(); const [profile, setProfile] = useState(null); useEffect(() => { if (!session || !isConfigured) return; supabase.from('customer_profiles').select('full_name,phone').eq('id', session.user.id).maybeSingle().then(({ data, error }) => { if (error) console.error('Could not load customer profile:', error.message); else setProfile(data) }) }, [session]); return <main className="wrap page"><div className="pageTitle"><span className="eyebrow">YOUR PROFILE</span><h1>My account</h1></div><div className="accountBox"><UserRound /><h3>{profile?.full_name || session?.user?.user_metadata?.full_name || 'Welcome'}</h3><p>{profile?.phone || session?.user?.phone}</p><p>Your mobile number is verified. Professional contact details are also available without signing in.</p><button className="secondary" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) { console.error('Could not sign out:', error.message); return } setPage('home') }}><LogOut /> Sign out</button></div></main> }
function ReceivedOrderForm({ products, onSaved }) {
    const { notify } = useApp();
    const [customer, setCustomer] = useState({ name: '', phone: '', address: '', paymentStatus: 'Pending', deliveryFee: '0', discount: '0' });
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [items, setItems] = useState([]);
    const [saving, setSaving] = useState(false);
    const availableProducts = products.filter(product => !/^d[1-6]$/.test(String(product.id)));
    const subtotal = items.reduce((sum, item) => sum + item.unit_price * item.qty, 0);
    const total = subtotal + Number(customer.deliveryFee || 0) - Number(customer.discount || 0);
    const addItem = () => {
        const product = availableProducts.find(item => item.id === productId);
        const qty = Number(quantity);
        if (!product || !Number.isInteger(qty) || qty < 1) { notify('Choose a product and enter a valid quantity.'); return }
        setItems(current => {
            const existing = current.find(item => item.product_id === product.id);
            return existing
                ? current.map(item => item.product_id === product.id ? { ...item, qty: item.qty + qty } : item)
                : [...current, { product_id: product.id, sku: product.sku || null, quality: product.quality || '', name: product.name, qty, unit_price: Number(product.price) }];
        });
    };
    const save = async event => {
        event.preventDefault();
        const deliveryFee = Number(customer.deliveryFee || 0);
        const discount = Number(customer.discount || 0);
        if (!customer.name.trim() || !customer.phone.trim() || !customer.address.trim() || !items.length) { notify('Enter customer name, phone, address and at least one product.'); return }
        if (![deliveryFee, discount, subtotal].every(Number.isFinite) || deliveryFee < 0 || discount < 0 || discount > subtotal + deliveryFee) { notify('Enter valid delivery and discount amounts.'); return }
        setSaving(true);
        const { data, error } = await supabase.from('orders').insert({
            user_id: null,
            items,
            subtotal,
            delivery_fee: deliveryFee,
            discount,
            total,
            customer_name: customer.name.trim(),
            customer_phone: customer.phone.trim(),
            delivery_address: customer.address.trim(),
            payment_status: customer.paymentStatus,
            status: 'received_whatsapp'
        }).select('*').single();
        setSaving(false);
        if (error) { notify(`Could not record received order: ${error.message}`); return }
        onSaved(data);
        setCustomer({ name: '', phone: '', address: '', paymentStatus: 'Pending', deliveryFee: '0', discount: '0' });
        setItems([]);
        notify('Received order saved.');
    };
    return <form className="receivedOrderForm" onSubmit={save}>
        <h3>Record an order received by phone / WhatsApp</h3>
        <div className="receivedCustomerFields">
            <label>Customer name<input required maxLength="160" value={customer.name} onChange={event => setCustomer({ ...customer, name: event.target.value })} /></label>
            <label>Phone<input required type="tel" maxLength="25" value={customer.phone} onChange={event => setCustomer({ ...customer, phone: event.target.value })} /></label>
            <label className="receivedAddress">Delivery address<input required maxLength="500" value={customer.address} onChange={event => setCustomer({ ...customer, address: event.target.value })} /></label>
        </div>
        <div className="receivedAddItem">
            <label>Product<select value={productId} onChange={event => setProductId(event.target.value)}><option value="">Select product</option>{availableProducts.map(product => <option key={product.id} value={product.id}>{product.name} · {product.sku || product.id} · {product.quality || 'Standard'} · {money(product.price)}</option>)}</select></label>
            <label>Quantity<input type="number" min="1" step="1" value={quantity} onChange={event => setQuantity(event.target.value)} /></label>
            <button type="button" className="secondary" onClick={addItem}><Plus size={16} /> Add product</button>
        </div>
        {items.length > 0 && <div className="receivedItems">{items.map(item => <div key={item.product_id}><span>{item.name}<small>ID: {item.sku || item.product_id} · {item.quality || 'Standard'}</small></span><label>Qty<input type="number" min="1" step="1" value={item.qty} onChange={event => { const qty = Number(event.target.value); if (Number.isInteger(qty) && qty > 0) setItems(current => current.map(line => line.product_id === item.product_id ? { ...line, qty } : line)) }} /></label><label>Rate<input type="number" min="0" step="0.01" value={item.unit_price} onChange={event => { const unit_price = Number(event.target.value); if (Number.isFinite(unit_price) && unit_price >= 0) setItems(current => current.map(line => line.product_id === item.product_id ? { ...line, unit_price } : line)) }} /></label><b>{money(item.unit_price * item.qty)}</b><button type="button" aria-label={`Remove ${item.name}`} onClick={() => setItems(current => current.filter(line => line.product_id !== item.product_id))}><Trash2 size={15} /></button></div>)}</div>}
        <div className="receivedTotals">
            <label>Delivery fee<input type="number" min="0" step="0.01" value={customer.deliveryFee} onChange={event => setCustomer({ ...customer, deliveryFee: event.target.value })} /></label>
            <label>Discount<input type="number" min="0" step="0.01" value={customer.discount} onChange={event => setCustomer({ ...customer, discount: event.target.value })} /></label>
            <label>Payment status<select value={customer.paymentStatus} onChange={event => setCustomer({ ...customer, paymentStatus: event.target.value })}><option>Pending</option><option>Paid</option></select></label>
            <strong>Total: {money(Number.isFinite(total) ? total : 0)}</strong>
        </div>
        <button className="primary" type="submit" disabled={saving}>{saving ? 'Saving order…' : 'Save received order'}</button>
    </form>;
}
function PolicyManager() {
    const { legalPages, setLegalPages, legalPagesLoaded, setLegalPagesLoaded, legalPagesError, setLegalPagesError, notify } = useApp();
    const [editing, setEditing] = useState('');
    const [draft, setDraft] = useState({ slug: 'returns', title: '', content: '' });
    const missingSlugs = ['returns', 'privacy'].filter(slug => !legalPages.some(policy => policy.slug === slug));
    const reset = (records = legalPages) => {
        const available = ['returns', 'privacy'].filter(slug => !records.some(policy => policy.slug === slug));
        setEditing('');
        setDraft({ slug: available[0] || 'returns', title: '', content: '' });
    };
    const edit = policy => {
        setEditing(policy.slug);
        setDraft({ slug: policy.slug, title: policy.title, content: policy.content });
    };
    const save = async event => {
        event.preventDefault();
        if (!draft.title.trim() || !draft.content.trim()) { notify('Enter a policy title and content.'); return }
        if (!editing && legalPages.some(policy => policy.slug === draft.slug)) { notify('That policy already exists. Edit it from the list.'); return }
        const values = { title: draft.title.trim(), content: draft.content.trim(), updated_at: new Date().toISOString() };
        const request = editing
            ? supabase.from('legal_pages').update(values).eq('slug', editing)
            : supabase.from('legal_pages').insert({ ...values, slug: draft.slug });
        const { data, error } = await request.select('slug,title,content').single();
        if (error) { notify(`Could not save policy: ${error.message}`); return }
        const updatedPages = [...legalPages.filter(policy => policy.slug !== data.slug), data].sort((a, b) => a.slug.localeCompare(b.slug));
        setLegalPages(updatedPages);
        setLegalPagesLoaded(true);
        setLegalPagesError('');
        reset(updatedPages);
        notify('Policy saved and published.');
    };
    const remove = async policy => {
        if (!window.confirm(`Permanently delete the ${policy.title}? Visitors will no longer see this policy.`)) return;
        const { data, error } = await supabase.from('legal_pages').delete().eq('slug', policy.slug).select('slug').maybeSingle();
        if (error) { notify(`Could not delete policy: ${error.message}`); return }
        if (!data) { notify('Could not delete policy: the record was not found.'); return }
        const updatedPages = legalPages.filter(item => item.slug !== policy.slug);
        setLegalPages(updatedPages);
        if (editing === policy.slug || !editing) reset(updatedPages);
        notify('Policy deleted.');
    };
    return <div className="policyAdmin">
        <div className="adminList"><h3>Public policies</h3><p>Edit the text visitors see, or delete a policy to unpublish it. Policy content is displayed as text; use a line starting with <code>## </code> for a section heading.</p>
            {!legalPagesLoaded && <p>Loading policy records…</p>}
            {legalPagesError && <p className="policyAdminError">Could not load policy records: {legalPagesError}. Apply the latest Supabase schema before editing policies.</p>}
            {legalPages.map(policy => <div className="adminRow" key={policy.slug}><div><b>{policy.title}</b><small>Public page: {policy.slug === 'returns' ? 'Returns & warranty' : 'Privacy'}</small></div><div className="rowActions"><button onClick={() => edit(policy)}>Edit</button><button className="danger" onClick={() => remove(policy)}>Delete</button></div></div>)}
            {legalPagesLoaded && !legalPagesError && !legalPages.length && <p>No published policy pages. Create one below.</p>}
        </div>
        {editing || missingSlugs.length > 0 ? <form className="adminForm policyEditor" onSubmit={save}>
            <h3>{editing ? 'Edit policy' : 'Create policy'}</h3>
            <label>Policy page<select disabled={!!editing} value={draft.slug} onChange={event => setDraft({ ...draft, slug: event.target.value })}>{(['returns', 'privacy'].filter(slug => slug === editing || !legalPages.some(policy => policy.slug === slug))).map(slug => <option key={slug} value={slug}>{slug === 'returns' ? 'Returns & warranty' : 'Privacy'}</option>)}</select></label>
            <label>Page heading<input required maxLength="120" value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></label>
            <label>Policy content<textarea required maxLength="12000" value={draft.content} onChange={event => setDraft({ ...draft, content: event.target.value })} placeholder={'## Section heading\nPolicy details...'} /></label>
            <button className="primary full" disabled={!legalPagesLoaded || Boolean(legalPagesError)}>{editing ? 'Save changes' : 'Publish policy'}</button>
            {editing && <button type="button" className="secondary full" onClick={reset}>Cancel edit</button>}
        </form> : <div className="adminList"><p>Both policy pages exist. Select Edit to update a policy, or delete one before creating it again.</p></div>}
    </div>;
}
function Admin() {
    const { isAdmin, products, plumbers, offers, coupons, settings, updateSettings, load, notify } = useApp();
    const [tab, setTab] = useState('products');
    const [editing, setEditing] = useState(null);
    const [orders, setOrders] = useState([]);
    const [selectedBill, setSelectedBill] = useState(null);
    const billRef = useRef(null);
    const [customers, setCustomers] = useState([]);
    const [uploading, setUploading] = useState(false);
    const blank = { sku: '', quality: '', name: '', category: 'Wash Basins', price: '', description: '', image: '', featured: false, in_stock: true, active: true, phone: '', area: '', speciality: '', experience: '', service_type: 'plumber', rating: '0', reviews: '', title: '', subtitle: '', discount_text: 'SPECIAL OFFER', code: '', discount_type: 'fixed', discount_value: '', minimum_order: '0', expires_at: '' };
    const [form, setForm] = useState(blank);
    const names = { products: 'product', plumbers: 'professional', offers: 'offer', coupons: 'coupon' };

    useEffect(() => {
        if (!isAdmin || !isConfigured) return;
        Promise.all([
            supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
            supabase.from('customer_profiles').select('id,full_name,phone,created_at').order('created_at', { ascending: false }).limit(5000)
        ]).then(([ordersResult, customersResult]) => {
            if (ordersResult.error) notify(`Could not load orders: ${ordersResult.error.message}`);
            else setOrders(ordersResult.data || []);
            if (customersResult.error) notify(`Could not load customer records: ${customersResult.error.message}`);
            else setCustomers(customersResult.data || []);
        });
    }, [isAdmin, tab]);

    if (!isAdmin) return <main className="wrap page"><div className="empty"><Lock /><h2>Admin access required</h2><p>Sign in with an account assigned the admin role.</p></div></main>;
    const reset = () => { setEditing(null); setForm(blank) };
    const startEdit = record => { setEditing(record.id); setForm({ ...blank, ...record }) };
    const table = tab === 'plumbers' ? 'plumbers' : tab;
    const uploadPhoto = async file => {
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
            notify('Choose a JPG, PNG or WebP image smaller than 5 MB.');
            return;
        }
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-100);
        setUploading(true);
        try {
            const path = `${crypto.randomUUID()}-${safeName}`;
            const { error } = await supabase.storage.from('product-images').upload(path, file, { contentType: file.type, upsert: false });
            if (error) { notify(`Photo upload failed: ${error.message}`); return }
            const { data } = supabase.storage.from('product-images').getPublicUrl(path);
            setForm(current => ({ ...current, image: data.publicUrl }));
            notify('Photo uploaded.');
        } catch (error) {
            notify(`Photo upload failed: ${error instanceof Error ? error.message : 'Unexpected error'}`);
        } finally {
            setUploading(false);
        }
    };
    const save = async event => {
        event.preventDefault();
        let payload;
        if (tab === 'products') payload = { sku: form.sku.trim().toUpperCase() || null, quality: form.quality.trim(), name: form.name.trim(), category: form.category.trim(), price: Number(form.price), description: form.description, image: form.image, featured: !!form.featured, in_stock: !!form.in_stock, active: !!form.active };
        else if (tab === 'plumbers') payload = { name: form.name.trim(), phone: form.phone.trim(), area: form.area, speciality: form.speciality, experience: form.experience, service_type: form.service_type, rating: Number(form.rating), reviews: form.reviews, active: !!form.active };
        else if (tab === 'offers') payload = { title: form.title.trim(), subtitle: form.subtitle, discount_text: form.discount_text, code: form.code.trim(), image: form.image, active: !!form.active };
        else payload = { code: form.code.trim().toUpperCase(), discount_type: form.discount_type, discount_value: Number(form.discount_value), minimum_order: Number(form.minimum_order || 0), expires_at: form.expires_at, active: !!form.active };
        if (tab === 'products' && (!Number.isFinite(payload.price) || payload.price < 0)) { notify('Enter a valid product price.'); return }
        if (tab === 'coupons' && (!payload.discount_value || payload.discount_value <= 0 || !payload.expires_at)) { notify('Enter a valid discount and expiry date.'); return }
        const request = editing ? supabase.from(table).update(payload).eq('id', editing) : supabase.from(table).insert(payload);
        const { error } = await request;
        if (error) { notify(`Could not save ${names[tab]}: ${error.message}`); return }
        notify(`${names[tab]} saved.`);
        reset();
        await load();
    };
    const removeRecord = async id => {
        if (!window.confirm(`Permanently delete this ${names[tab]}?`)) return;
        const { error } = await supabase.from(table).delete().eq('id', id);
        if (error) { notify(`Could not delete ${names[tab]}: ${error.message}`); return }
        notify(`${names[tab]} deleted.`);
        await load();
    };
    const updatePaymentStatus = async order => {
        const payment_status = order.payment_status === 'Paid' ? 'Pending' : 'Paid';
        const { data, error } = await supabase.from('orders').update({ payment_status }).eq('id', order.id).select('*').single();
        if (error) { notify(`Could not update payment status: ${error.message}`); return }
        setOrders(current => current.map(item => item.id === order.id ? data : item));
        notify(`Payment marked ${payment_status.toLowerCase()}.`);
    };
    const prepareBill = async order => {
        const { data, error } = await supabase.rpc('ensure_order_bill', { p_order_id: order.id });
        if (error) { notify(`Could not prepare bill: ${error.message}`); return }
        if (!data?.bill_number || !data?.bill_created_at) { notify('Could not prepare bill: the server returned incomplete bill details.'); return }
        const bill = { ...order, ...data };
        setOrders(current => current.map(item => item.id === order.id ? bill : item));
        setSelectedBill(bill);
    };
    const downloadBill = async () => {
        if (!billRef.current || !selectedBill) return;
        try {
            const { default: html2pdf } = await import('html2pdf.js');
            await html2pdf().set({
                margin: 10,
                filename: `${selectedBill.bill_number.replace(/\//g, '-')}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            }).from(billRef.current).save();
        } catch (error) {
            notify(`Could not download bill: ${error instanceof Error ? error.message : 'Unexpected error'}`);
        }
    };
    const exportCustomers = () => {
        const safeCell = value => {
            const text = String(value || '');
            const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
            return `"${safe.replace(/"/g, '""')}"`;
        };
        const rows = [['Name', 'Mobile number', 'Joined'], ...customers.map(c => [c.full_name, c.phone, new Date(c.created_at).toLocaleDateString('en-IN')])];
        const csv = `\uFEFF${rows.map(row => row.map(safeCell).join(',')).join('\r\n')}`;
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'kalika-customers.csv';
        link.click();
        URL.revokeObjectURL(url);
    };
    const records = tab === 'products' ? products : tab === 'plumbers' ? plumbers : tab === 'offers' ? offers : coupons;
    const recordName = record => tab === 'offers' ? record.title : tab === 'coupons' ? record.code : record.name;
    const recordDetail = record => tab === 'products' ? `ID ${record.sku || record.id} · ${record.quality || 'Quality not specified'} · ${money(record.price)} · ${record.category} · ${record.in_stock === false ? 'Out of stock' : 'In stock'}` : tab === 'plumbers' ? `${record.service_type} · ${record.phone || 'No phone'} · ${record.area || ''}` : tab === 'offers' ? `${record.discount_text || 'Offer'} · ${record.active ? 'Running' : 'Hidden'}` : `${record.discount_type === 'percent' ? `${record.discount_value}%` : money(record.discount_value)} off · expires ${record.expires_at} · ${record.active ? 'Active' : 'Paused'}`;
    const tabs = [['products', 'Products', <Package key="p" />], ['plumbers', 'Services', <Users key="s" />], ['offers', 'Ads & offers', <Star key="o" />], ['coupons', 'Coupons', <Tag key="c" />], ['policies', 'Policies', <FileText key="legal" />], ['settings', 'Website settings', <LayoutDashboard key="settings" />], ['orders', 'Orders', <ShoppingBag key="r" />], ['customers', 'Customers', <Download key="u" />]];
    const settingOptions = [
        ['showLoginButton', 'Login / signup button', 'Show or hide customer login and signup from the storefront.'],
        ['showSearchButton', 'Search button', 'Show or hide the search shortcut in the header.'],
        ['showCartButton', 'Cart button', 'Show or hide the cart shortcut in the header.'],
        ['showHomeHeading', 'Homepage main heading', 'Show or hide the large heading in the homepage hero.'],
        ['showProducts', 'Featured products section', 'Show or hide the featured product grid on the homepage.'],
        ['showOffers', 'Offers section', 'Show or hide promotional offers on the homepage.'],
        ['showProfessionalServices', 'Plumber services banner', 'Show or hide the services banner on the homepage.']
    ];
    return <main className="wrap page adminPage">
        <div className="pageTitle"><span className="eyebrow">STORE MANAGEMENT</span><h1>Admin dashboard</h1><p>Manage catalogue, local services, promotions, policies, orders and customer contacts.</p></div>
        <div className="adminTabs">{tabs.map(([id, label, icon]) => <button key={id} className={tab === id ? 'selected' : ''} onClick={() => { setTab(id); reset() }}>{icon}{label}</button>)}</div>
        {tab === 'policies' ? <PolicyManager />
            : tab === 'settings' ? <div className="adminList"><h3>Storefront visibility</h3><p>Changes are saved immediately and apply to all visitors.</p>{settingOptions.map(([key, title, description]) => <label className="adminSettingRow" key={key}><span><b>{title}</b><small>{description}</small></span><input type="checkbox" checked={!!settings[key]} onChange={event => updateSettings({ [key]: event.target.checked })} /></label>)}</div>
            : tab === 'orders' ? <div className="adminOrders"><ReceivedOrderForm products={products} onSaved={order => setOrders(current => [order, ...current])} /><div className="adminList"><h3>Saved orders</h3>{orders.map(order => <div className="adminRow adminOrderRow" key={order.id}><div><b>{order.customer_name || 'Customer order'} · {money(order.total)}</b><small>{order.customer_phone || 'Phone not saved'} · {order.status} · {new Date(order.created_at).toLocaleString('en-IN')}</small>{order.delivery_address && <small>{order.delivery_address}</small>}<small>{(order.items || []).map(item => `${item.name}${item.quality ? ` (${item.quality})` : ''} · ID ${item.sku || item.product_id || 'N/A'} × ${item.qty}`).join(', ')}</small><small>Payment: {order.payment_status || 'Pending'}{order.bill_number ? ` · Bill ${order.bill_number}` : ''}</small></div><div className="adminOrderActions"><button className="secondary" onClick={() => updatePaymentStatus(order)}>{order.payment_status === 'Paid' ? 'Mark pending' : 'Mark paid'}</button><button className="primary" onClick={() => prepareBill(order)}><FileText size={16} /> {order.bill_number ? 'View / download bill' : 'Create bill'}</button></div></div>)}{!orders.length && <p>No saved orders yet.</p>}</div></div>
            : tab === 'customers' ? <div className="adminList"><div className="customerExportHead"><div><h3>Verified customers ({customers.length})</h3><p>Names and mobile numbers are saved after OTP verification.</p></div><button className="primary" onClick={exportCustomers}><Download /> Export Excel-compatible CSV</button></div>{customers.slice(0, 100).map(customer => <div className="adminRow" key={customer.id}><div><b>{customer.full_name}</b><small>{customer.phone} · {new Date(customer.created_at).toLocaleDateString('en-IN')}</small></div></div>)}{customers.length > 100 && <p>Showing latest 100. Export includes up to 5,000 verified customers.</p>}{!customers.length && <p>No verified customers yet.</p>}</div>
            : <div className="adminLayout">
                <form className="adminForm" onSubmit={save}>
                    <h3>{editing ? 'Edit' : 'Add'} {names[tab]}</h3>
                    {tab === 'products' && <>
                        <label>Product ID / SKU<input maxLength="40" value={form.sku || ''} onChange={e => setForm({ ...form, sku: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })} placeholder="Leave blank to auto-generate" /><small className="muted">Must be unique for each product quality/variant.</small></label>
                        <label>Quality / variant<input maxLength="100" value={form.quality || ''} onChange={e => setForm({ ...form, quality: e.target.value })} placeholder="e.g. Standard, Premium, Heavy-duty" /></label>
                        <label>Name<input required maxLength="160" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
                        <label>Category<input required maxLength="80" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></label>
                        <label>Price (INR)<input type="number" min="0" step="0.01" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label>
                        <label>Product photo<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={e => uploadPhoto(e.target.files?.[0])} /></label>
                        {uploading && <small className="muted">Uploading photo…</small>}
                        <label>Or image URL<input type="url" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></label>
                        {form.image && <img className="adminImagePreview" src={form.image} alt="Product preview" />}
                        <label>Description<textarea maxLength="1000" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
                        <label className="check"><input type="checkbox" checked={!!form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} /> Featured product</label>
                        <label className="check"><input type="checkbox" checked={!!form.in_stock} onChange={e => setForm({ ...form, in_stock: e.target.checked })} /> Available / in stock</label>
                    </>}
                    {tab === 'plumbers' && <>
                        <label>Service type<select value={form.service_type} onChange={e => setForm({ ...form, service_type: e.target.value })}><option value="plumber">Plumber</option><option value="interior">Interior designer</option><option value="property_dealer">Property dealer</option></select></label>
                        <label>Name<input required maxLength="120" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
                        <label>Contact number<input type="tel" required maxLength="20" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
                        <label>Service area<input maxLength="120" value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} /></label>
                        <label>Speciality<input maxLength="120" value={form.speciality} onChange={e => setForm({ ...form, speciality: e.target.value })} /></label>
                        <label>Experience / details<input maxLength="240" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} /></label>
                        <label>Rating (0–5)<input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} /></label>
                        <label>Review<textarea maxLength="500" value={form.reviews} onChange={e => setForm({ ...form, reviews: e.target.value })} /></label>
                    </>}
                    {tab === 'offers' && <>
                        <label>Ad / offer headline<input required maxLength="160" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
                        <label>Description<input maxLength="300" value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} /></label>
                        <label>Badge text<input maxLength="50" value={form.discount_text} onChange={e => setForm({ ...form, discount_text: e.target.value })} /></label>
                        <label>Promo code<input maxLength="40" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} /></label>
                        <label>Banner image URL<input type="url" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} /></label>
                    </>}
                    {tab === 'coupons' && <>
                        <label>Coupon code<input required maxLength="32" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} /></label>
                        <label>Discount type<select value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })}><option value="fixed">Fixed amount (₹)</option><option value="percent">Percentage (%)</option></select></label>
                        <label>Discount value<input type="number" min="0.01" max={form.discount_type === 'percent' ? '100' : undefined} step="0.01" required value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} /></label>
                        <label>Minimum cart value (₹)<input type="number" min="0" step="1" value={form.minimum_order} onChange={e => setForm({ ...form, minimum_order: e.target.value })} /></label>
                        <label>Expiry date<input type="date" required min={new Date().toISOString().slice(0, 10)} value={form.expires_at} onChange={e => setForm({ ...form, expires_at: e.target.value })} /></label>
                    </>}
                    {tab !== 'coupons' && <label className="check"><input type="checkbox" checked={form.active !== false} onChange={e => setForm({ ...form, active: e.target.checked })} /> Visible / running on website</label>}
                    {tab === 'coupons' && <label className="check"><input type="checkbox" checked={form.active !== false} onChange={e => setForm({ ...form, active: e.target.checked })} /> Coupon active</label>}
                    <button className="primary full" disabled={uploading}>{editing ? 'Update' : 'Save'} {names[tab]}</button>
                    {editing && <button type="button" className="secondary full" onClick={reset}>Cancel edit</button>}
                </form>
                <div className="adminList"><h3>Existing {tab === 'plumbers' ? 'services' : tab}</h3>{records.map(record => <div className="adminRow" key={record.id}><div><b>{recordName(record)}</b><small>{recordDetail(record)}</small></div><div className="rowActions"><button onClick={() => startEdit(record)}>Edit</button><button className="danger" onClick={() => removeRecord(record.id)}>Delete</button></div></div>)}{!records.length && <p>No records yet.</p>}</div>
            </div>}
        {selectedBill && <div className="invoiceOverlay" role="dialog" aria-modal="true" aria-label="Order bill"><div className="invoiceDialog"><div className="invoiceToolbar"><b>Bill {selectedBill.bill_number}</b><button type="button" className="iconbtn" aria-label="Close bill" onClick={() => setSelectedBill(null)}><X /></button></div><div className="billDocument" ref={billRef}>
            <header className="billHeader"><div><h1>Kalika Sanitary Store</h1><p>{env('VITE_STORE_ADDRESS', 'Swarg Asharm Road near Railway line Hapur')}<br />Phone: {env('VITE_STORE_PHONE', '+91 8477992808')}</p></div><div className="billTitle"><b>NON-GST BILL</b><span>Not a GST tax invoice</span></div></header>
            <div className="billMeta"><div><b>Bill no.</b><span>{selectedBill.bill_number}</span></div><div><b>Date</b><span>{new Date(selectedBill.bill_created_at).toLocaleDateString('en-IN')}</span></div></div>
            <section className="billCustomer"><h3>Bill to</h3><p><b>{selectedBill.customer_name || 'Walk-in customer'}</b><br />Phone: {selectedBill.customer_phone || '—'}<br />Address: {selectedBill.delivery_address || '—'}</p></section>
            <table className="billItems"><thead><tr><th>Product / ID</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>{(selectedBill.items || []).map((item, index) => <tr key={`${item.product_id || item.sku || index}-${index}`}><td>{item.name}{item.quality ? ` (${item.quality})` : ''}<small>ID: {item.sku || item.product_id || 'N/A'}</small></td><td>{item.qty}</td><td>{money(item.unit_price)}</td><td>{money(Number(item.unit_price || 0) * Number(item.qty || 0))}</td></tr>)}</tbody></table>
            <div className="billTotals"><div><span>Subtotal</span><b>{money(selectedBill.subtotal ?? (selectedBill.items || []).reduce((sum, item) => sum + Number(item.unit_price || 0) * Number(item.qty || 0), 0))}</b></div><div><span>Delivery fee</span><b>{money(selectedBill.delivery_fee)}</b></div><div><span>Discount</span><b>-{money(selectedBill.discount)}</b></div><div className="billGrand"><span>Total</span><b>{money(selectedBill.total)}</b></div><div><span>Payment status</span><b>{selectedBill.payment_status || 'Pending'}</b></div></div>
            <p className="billFooter">Thank you for shopping with Kalika Sanitary Store.</p>
        </div><button className="primary invoiceDownload" onClick={downloadBill}><Download size={17} /> Download PDF</button></div></div>}
    </main>;
}
createRoot(document.getElementById('root')).render(<App />);
