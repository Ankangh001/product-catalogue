import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Search, Star, X } from 'lucide-react';
import '@fontsource-variable/manrope';
import '../css/catalogue.css';
type Product = {
    id: number;
    name: string;
    category: string;
    description: string;
    price: number;
    rating: number;
    image: string;
};

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function Photo({ product }: { product: Product }) {
    const [failed, setFailed] = useState(false);
    return failed ? <span>Photo unavailable</span> :
        <img className="art" src={product.image} alt={product.name} onError={() => setFailed(true)}/>;
}

const root = document.getElementById('catalogue')!;
const products: Product[] = JSON.parse(root.dataset.products!);
const featured = products.slice(0, 5);
const categories = [...new Set(products.map(p => p.category))];
const slug = (p: Product) => String(p.id);
const link = (p: Product) => '?product=' + slug(p);
const params = new URLSearchParams(location.search);
const category = params.get('category');
const query = params.get('q')?.trim() || '';
const selected = products.find(p => slug(p) === params.get('product'));
const home = !category && !query && !params.has("product");

function Header() {
    return <header>
        <a className="brand" href="./"><span aria-hidden="true"/>Forma</a>
        <nav aria-label="Catalogue">
            <a href="./" aria-current={home ? 'page' : undefined}>Home</a>
            {categories.map(c => <a key={c} href={'?category='+encodeURIComponent(c)}
                aria-current={category === c ? 'page' : undefined}>{c}</a>)}
        </nav>
        <form role="search">
            <input aria-label="Search products" name="q" placeholder="Search products" defaultValue={query}/>
            <button aria-label="Search"><Search size={19}/></button>
        </form>
    </header>;
}

function Hero() {
    const [index, setIndex] = useState(0);
    const item = featured[index];
    const move = (step: number) => setIndex((index + step + featured.length) % featured.length);
    return <section className="hero" aria-label="Featured collection">
        <div className="intro">
            <small>The Forma edit</small>
            <h1>Everyday <em>finds.</em></h1>
            <p>Explore clothing, jewelry and electronics.</p>
            <a className="primary" href={link(item)}>View product <ArrowRight size={18}/></a>
        </div>
        <a href={link(item)} className="display" aria-label={item.name}><Photo key={item.id} product={item}/></a>
        <div className="slides">
            <button aria-label="Previous product" onClick={() => move(-1)}><ChevronLeft/></button>
            <span aria-live="polite">{item.name}</span>
            <button aria-label="Next product" onClick={() => move(1)}><ChevronRight/></button>
        </div>
    </section>;
}

function Rating({ item }: { item: Product }) {
    return <span className="rating"><Star size={14} fill="currentColor"/>{item.rating.toFixed(1)}</span>;
}

function Grid({ title, items }: { title: string; items: Product[] }) {
    return <section className="listing">
        <h2>{title}</h2>
        <div className="grid">{items.map(item => <a key={item.id} href={link(item)}>
            <div className="tile"><Photo key={item.id} product={item}/><Rating item={item}/></div>
            <h3>{item.name}</h3>
            <span className="price">{usd.format(item.price)}</span>
        </a>)}</div>
        {!items.length && <p>No products found. <a href="./">Return to the catalogue</a></p>}
    </section>;
}

function Details({ item }: { item: Product }) {
    const [open, setOpen] = useState(false);
    return <article>
        <div className="tile"><Photo key={item.id} product={item}/></div>
        <div>
            <small>{item.category}</small>
            <h1>{item.name}</h1>
            <strong>{usd.format(item.price)}</strong> <Rating item={item}/>
            <p>{item.description}</p>
            <button className="primary" aria-expanded={open} onClick={() => setOpen(!open)}>
                Enquire {open ? <X size={18}/> : <ArrowRight size={18}/>}
            </button>
            {open && <form className="enquiry" onSubmit={event => event.preventDefault()}>
                <label>Name<input autoComplete="name" required/></label>
                <label>Email<input type="email" autoComplete="email" required/></label>
                <label>Message<textarea rows={3}/></label>
                <span>Preview only. Email delivery is not connected yet.</span>
                <button className="primary" disabled>Send enquiry</button>
            </form>}
        </div>
    </article>;
}

function Catalogue() {
    if (!products.length) return <section><h2>Catalogue unavailable</h2>
        <p>Products could not be loaded. Please try again shortly.</p>
        <a className="primary" href="./">Try again</a></section>;
    if (params.has('product') && !selected) return <h2>Product not found</h2>;
    if (home) return <><Hero/><Grid title="Top rated" items={featured}/></>;
    if (selected) return <Details item={selected}/>;
    if (query) {
        const matches = products.filter(p => [p.name, p.description, p.category]
            .some(field => field.toLowerCase().includes(query.toLowerCase())));
        return <Grid title={'Results for “'+query+'”'} items={matches}/>;
    }
    const items = products.filter(p => p.category === category).sort((a,b) => b.rating - a.rating);
    return <>
        <Grid title={'Top rated in '+category} items={items.slice(0,1)}/>
        {items.length > 1 && <Grid title={'More in '+category} items={items.slice(1)}/>}
    </>;
}

createRoot(root).render(<>
    <Header/>
    <main>
        {!home && <a className="back" href="./"><ArrowLeft size={17}/> Back to home</a>}
        <Catalogue/>
    </main>
</>);
