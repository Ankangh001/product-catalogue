import { createRoot } from "react-dom/client";
import { useState, useRef, useEffect } from "react";
import {
    ArrowLeft,
    Check,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Search,
    Star,
    X,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "../css/catalogue.css";
type Product = {
    id: number;
    name: string;
    category: string;
    description: string;
    price: number;
    rating: number;
    image: string;
};

const usd = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

function Photo({ product }: { product: Product }) {
    const [failed, setFailed] = useState(false);
    return failed ? (
        <span>Photo unavailable</span>
    ) : (
        <img
            onLoad={(e) => e.currentTarget.classList.add("loaded")}
            className="art"
            src={product.image}
            alt={product.name}
            onError={() => setFailed(true)}
        />
    );
}

const root = document.getElementById("catalogue")!;
const products: Product[] = JSON.parse(root.dataset.products!);
const featured = products.slice(0, 5);
const categories = [...new Set(products.map((p) => p.category))];
const slug = (p: Product) => String(p.id);
const link = (p: Product) => "?product=" + slug(p);
const params = new URLSearchParams(location.search);
const category = params.get("category");
const query = params.get("q")?.trim() || "";
const selected = products.find((p) => slug(p) === params.get("product"));
const home = !category && !query && !params.has("product");

function matches(p: Product, term: string) {
    return [p.name, p.category, p.description].some((field) =>
        field.toLowerCase().includes(term.trim().toLowerCase()),
    );
}

function Highlight({ text, term }: { text: string; term: string }) {
    const start = text.toLowerCase().indexOf(term.toLowerCase());
    if (start < 0 || !term) return <>{text}</>;
    return (
        <>
            {text.slice(0, start)}
            <mark>{text.slice(start, start + term.length)}</mark>
            {text.slice(start + term.length)}
        </>
    );
}

function Header() {
    const [term, setTerm] = useState(query);
    const [show, setShow] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    useEffect(() => {
        const focus = (e: KeyboardEvent) => {
            if (
                e.key === "/" &&
                !e.ctrlKey &&
                !e.metaKey &&
                !document.querySelector("dialog[open]") &&
                !(
                    e.target instanceof HTMLInputElement ||
                    e.target instanceof HTMLTextAreaElement
                )
            ) {
                e.preventDefault();
                input.current?.focus();
            }
        };
        window.addEventListener("keydown", focus);
        return () => window.removeEventListener("keydown", focus);
    }, []);
    const suggestions = products.filter((p) => matches(p, term)).slice(0, 4);
    return (
        <header>
            <a className="brand" href="./">
                <span aria-hidden="true" />
                Forma
            </a>
            <nav aria-label="Catalogue">
                <a href="./" aria-current={home ? "page" : undefined}>
                    Home
                </a>
                {categories.map((c) => (
                    <a
                        key={c}
                        href={"?category=" + encodeURIComponent(c)}
                        aria-current={category === c ? "page" : undefined}
                    >
                        {c.endsWith("'s Clothing") ? (
                            <>
                                {c.split("'")[0]}
                                <span className="suffix">'s Clothing</span>
                            </>
                        ) : (
                            c
                        )}
                    </a>
                ))}
            </nav>
            <form
                role="search"
                onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget))
                        setShow(false);
                }}
                onKeyDown={(e) => {
                    if (e.key === "Escape") setShow(false);
                }}
            >
                <input
                    ref={input}
                    aria-label="Search products"
                    name="q"
                    autoComplete="off"
                    placeholder="Search products"
                    value={term}
                    onFocus={() => setShow(true)}
                    onChange={(e) => {
                        setTerm(e.target.value);
                        setShow(true);
                    }}
                />
                {term && (
                    <button
                        aria-label="Clear search"
                        type="button"
                        onClick={() => {
                            setTerm("");
                            input.current?.focus();
                        }}
                    >
                        <X size={16} />
                    </button>
                )}
                <button aria-label="Search">
                    <Search size={19} />
                </button>
                {show && term.trim() && (
                    <div className="suggestions">
                        {suggestions.map((p) => (
                            <a key={p.id} href={link(p)}>
                                <span>
                                    <Highlight
                                        text={p.name}
                                        term={term.trim()}
                                    />
                                </span>{" "}
                                <b>{usd.format(p.price)}</b>
                            </a>
                        ))}
                        {!suggestions.length && (
                            <p>No matches. Try a different keyword.</p>
                        )}
                    </div>
                )}
            </form>
        </header>
    );
}

function Hero() {
    const [index, setIndex] = useState(0);
    const item = featured[index];
    const move = (step: number) =>
        setIndex((index + step + featured.length) % featured.length);
    return (
        <section
            className="hero"
            data-category={item.category}
            aria-label="Featured collection"
        >
            <div className="intro">
                <small>
                    {item.category} · 0{index + 1} / 0{featured.length}
                </small>
                <h1>
                    Everyday <em>finds.</em>
                </h1>
                <p>
                    {usd.format(item.price)} · {item.rating.toFixed(1)} ★
                </p>
                <a className="primary" href={link(item)}>
                    View product <ArrowRight size={18} />
                </a>
            </div>
            <a href={link(item)} className="display" aria-label={item.name}>
                <Photo key={item.id} product={item} />
            </a>
            <div className="slides">
                <button aria-label="Previous product" onClick={() => move(-1)}>
                    <ChevronLeft />
                </button>
                <span aria-live="polite">{item.name}</span>
                <button aria-label="Next product" onClick={() => move(1)}>
                    <ChevronRight />
                </button>
            </div>
        </section>
    );
}

function Rating({ item }: { item: Product }) {
    return (
        <span className="rating">
            <Star size={14} fill="currentColor" />
            {item.rating.toFixed(1)}
        </span>
    );
}

function Grid({ title, items }: { title: string; items: Product[] }) {
    return (
        <section className="listing">
            <h2>{title}</h2>
            <div className="grid">
                {items.map((item) => (
                    <a key={item.id} href={link(item)}>
                        <div className="tile">
                            <Photo key={item.id} product={item} />
                            <Rating item={item} />
                        </div>
                        <h3>
                            <Highlight text={item.name} term={query} />
                        </h3>
                        <span className="price">{usd.format(item.price)}</span>
                    </a>
                ))}
            </div>
            {!items.length && (
                <p>
                    No matches. Try a shorter term or a category.{" "}
                    <a href="./">Return to the catalogue</a>
                </p>
            )}
        </section>
    );
}

function Details({ item }: { item: Product }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [status, setStatus] = useState<"ready" | "sending" | "sent">("ready");
    const [error, setError] = useState("");
    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (status !== "ready") return;
        setStatus("sending");
        setError("");
        const body = new FormData(e.currentTarget);
        body.set("product_id", String(item.id));
        try {
            const response = await fetch("/enquiries", {
                method: "POST",
                body,
                headers: {
                    Accept: "application/json",
                    "X-CSRF-TOKEN": document.querySelector<HTMLMetaElement>(
                        "meta[name=csrf-token]",
                    )!.content,
                },
            });
            if (response.status === 201) {
                setStatus("sent");
                return;
            }
            const result = await response.json();
            setError(
                response.status === 419
                    ? "Session expired. Refresh this page."
                    : response.status === 429
                      ? "Too many attempts. Try again in a minute."
                      : [409, 422, 503].includes(response.status)
                        ? result.message
                        : "Unable to send. Please try again.",
            );
        } catch {
            setError(
                "Could not confirm delivery. Check your connection and try again.",
            );
        }
        setStatus("ready");
    }
    return (
        <article>
            <div className="tile">
                <Photo key={item.id} product={item} />
            </div>
            <div>
                <small>{item.category}</small>
                <h1>{item.name}</h1>
                <strong>{usd.format(item.price)}</strong> <Rating item={item} />
                <p>{item.description}</p>
                <button
                    className="primary"
                    aria-haspopup="dialog"
                    onClick={() => dialog.current?.showModal()}
                >
                    Enquire <ArrowRight size={18} />
                </button>
                <dialog ref={dialog} aria-labelledby="enquiry-title">
                    <button
                        className="close"
                        aria-label="Close enquiry"
                        onClick={() => dialog.current?.close()}
                    >
                        <X />
                    </button>
                    <small>Forma · Sales</small>
                    <h2 id="enquiry-title">Product enquiry</h2>
                    <div className="summary">
                        <Photo product={item} />
                        <div>
                            {item.name}
                            <br />
                            <strong>{usd.format(item.price)}</strong>
                        </div>
                    </div>
                    {status === "sent" ? (
                        <section role="status" className="success">
                            <Check size={36} />
                            <h2>Thank you!</h2>
                            <p>Your enquiry was sent to our sales team.</p>
                            <button
                                className="primary"
                                onClick={() => dialog.current?.close()}
                            >
                                Continue browsing
                            </button>
                        </section>
                    ) : (
                        <form className="enquiry" onSubmit={submit}>
                            <label>
                                Name
                                <input
                                    name="name"
                                    autoComplete="name"
                                    required
                                    maxLength={100}
                                    pattern=".*\S.*"
                                />
                                <span>Please enter your name.</span>
                            </label>
                            <label>
                                Email
                                <input
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    maxLength={254}
                                />
                                <span>Enter a valid email address.</span>
                            </label>
                            <label>
                                Message (optional)
                                <textarea
                                    name="message"
                                    maxLength={1500}
                                    rows={4}
                                    placeholder="What would you like to know?"
                                />
                            </label>
                            {error && <div role="alert">{error}</div>}
                            <button
                                className="primary"
                                disabled={status === "sending"}
                            >
                                {status === "sending"
                                    ? "Sending…"
                                    : "Send enquiry"}
                            </button>
                        </form>
                    )}
                </dialog>
            </div>
        </article>
    );
}

function Catalogue() {
    if (!products.length)
        return (
            <section>
                <h2>Catalogue unavailable</h2>
                <p>Products could not be loaded. Please try again shortly.</p>
                <a className="primary" href="./">
                    Try again
                </a>
            </section>
        );
    if (params.has("product") && !selected) return <h2>Product not found</h2>;
    if (home)
        return (
            <>
                <Hero />
                <Grid title="Top rated" items={featured} />
                <h2>Browse by category</h2>
                <div className="collections">
                    {categories.map((c) => {
                        const group = products.filter((p) => p.category === c);
                        return (
                            <a
                                key={c}
                                href={"?category=" + encodeURIComponent(c)}
                            >
                                <Photo product={group[1] ?? group[0]} />
                                <span>
                                    {c}
                                    <br />
                                    <small>{group.length} products</small>
                                </span>
                                <ArrowRight size={17} />
                            </a>
                        );
                    })}
                </div>
            </>
        );
    if (selected) return <Details item={selected} />;
    if (query) {
        return (
            <Grid
                title={"Results for “" + query + "”"}
                items={products.filter((p) => matches(p, query))}
            />
        );
    }
    const items = products
        .filter((p) => p.category === category)
        .sort((a, b) => b.rating - a.rating);
    return (
        <>
            <Grid
                title={"Top rated in " + category}
                items={items.slice(0, 1)}
            />
            {items.length > 1 && (
                <Grid title={"More in " + category} items={items.slice(1)} />
            )}
        </>
    );
}

createRoot(root).render(
    <>
        <Header />
        <main>
            {!home && (
                <a className="back" href="./">
                    <ArrowLeft size={17} /> Home
                </a>
            )}
            {selected && (
                <>
                    {" "}
                    /{" "}
                    <a
                        className="back"
                        href={
                            "?category=" + encodeURIComponent(selected.category)
                        }
                    >
                        {selected.category}
                    </a>{" "}
                    / Product
                </>
            )}
            <Catalogue />
        </main>
    </>,
);
