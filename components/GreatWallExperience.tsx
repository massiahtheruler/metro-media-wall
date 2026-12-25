"use client";

import BookingOptions from "@/components/BookingOptions";
import FireplaceOffer from "@/components/FireplaceOffer";
import emailjs from "@emailjs/browser";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  GalleryItem,
  ProductCategory,
  addOnLibrary,
  catalogItems,
  navItems,
} from "@/lib/catalog";
import { contractorProgram } from "@/lib/contractorProgram";
import { CONTACT_EMAIL, ESTIMATE_EMAIL, PHONE_DISPLAY, PHONE_NUMBER } from "@/lib/contact";

interface ExperienceProps {
  children: React.ReactNode;
}

export function SiteShell({ children }: ExperienceProps) {
  const pathname = usePathname();
  const [estimateOpen, setEstimateOpen] = useState(false);
  const [contractorOpen, setContractorOpen] = useState(false);
  const [investorOpen, setInvestorOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const footerRef = useRef<HTMLElement | null>(null);
  const [footerOffset, setFooterOffset] = useState(0);

  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === "#estimate") {
        setEstimateOpen(true);
        window.history.replaceState(null, "", window.location.pathname);
      } else if (window.location.hash === "#developers") {
        setInvestorOpen(true);
        window.history.replaceState(null, "", window.location.pathname);
      }
    };

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const updateFooterOffset = () => {
      const rect = footer.getBoundingClientRect();
      const isInView = rect.top < window.innerHeight && rect.bottom > 0;
      setFooterOffset(isInView ? Math.ceil(window.innerHeight - rect.top + 16) : 0);
    };

    updateFooterOffset();
    const intersectionObserver = new IntersectionObserver(
      () => updateFooterOffset(),
      { threshold: 0 },
    );

    intersectionObserver.observe(footer);
    window.addEventListener("scroll", updateFooterOffset, { passive: true });
    window.addEventListener("resize", updateFooterOffset);

    return () => {
      intersectionObserver.disconnect();
      window.removeEventListener("scroll", updateFooterOffset);
      window.removeEventListener("resize", updateFooterOffset);
    };
  }, []);

  const floatingButtonStyle = footerOffset > 0
    ? { bottom: `${footerOffset}px` }
    : undefined;

  return (
    <>
      <header className="site-header">
        <Link href="/home" className="brand-lockup" aria-label="Modern Media Walls home">
          <span className="brand-mark brand-mark--full">
            <Image
              src="/modern-media-walls-lockup.png"
              alt="Modern Media Walls"
              width={944}
              height={694}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
              unoptimized
              priority
            />
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navItems.map((item) =>
            item.href.startsWith("#") ? (
              <button
                key={item.label}
                type="button"
                className="nav-link nav-link--estimate"
                onClick={() => setEstimateOpen(true)}
              >
                {item.label}
              </button>
            ) : (
              <Link key={item.label} href={item.href} className="nav-link">
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <button className="stone-button stone-button--small header-estimate-button" onClick={() => setEstimateOpen(true)}>
          <span className="header-estimate-button__full">Request an estimate</span>
          <span className="header-estimate-button__short">Estimate</span>
        </button>
      </header>
      {children}
      <Footer
        footerRef={footerRef}
        onEstimate={() => setEstimateOpen(true)}
        onContact={() => setContactOpen(true)}
      />
      {pathname !== "/privacy" && pathname !== "/terms" ? (
        <button
          type="button"
          className="contractor-fab"
          style={floatingButtonStyle}
          onClick={() => setContractorOpen(true)}
        >
          Contractors
        </button>
      ) : null}
      {pathname === "/" ? (
        <Link href="/home" className="site-entry-fab" style={floatingButtonStyle}>
          Explore Modern <span aria-hidden="true">→</span>
        </Link>
      ) : null}
      <EstimateModal
        isOpen={estimateOpen}
        onClose={() => setEstimateOpen(false)}
      />
      <ContractorModal
        isOpen={contractorOpen}
        onClose={() => setContractorOpen(false)}
      />
      <InvestorModal
        isOpen={investorOpen}
        onClose={() => setInvestorOpen(false)}
      />
      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
        onEstimate={() => {
          setContactOpen(false);
          setEstimateOpen(true);
        }}
        onContractor={() => {
          setContactOpen(false);
          setContractorOpen(true);
        }}
      />
    </>
  );
}

export function ProductGallery({
  items,
  showFilters = false,
}: {
  items: GalleryItem[];
  showFilters?: boolean;
}) {
  const categories = useMemo(
    () => Array.from(new Set(items.map((item) => item.category))),
    [items],
  );
  const [activeCategory, setActiveCategory] = useState<ProductCategory | "all">("all");
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [estimateItem, setEstimateItem] = useState<GalleryItem | null>(null);

  const filteredItems =
    activeCategory === "all"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <div className="gallery-system">
      {showFilters && (
        <div className="filter-rail" aria-label="Category filters">
          <button
            className={`filter-chip ${activeCategory === "all" ? "is-active" : ""}`}
            onClick={() => setActiveCategory("all")}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category}
              className={`filter-chip ${activeCategory === category ? "is-active" : ""}`}
              onClick={() => setActiveCategory(category)}
            >
              {formatCategory(category)}
            </button>
          ))}
        </div>
      )}
      <div className="product-grid">
        {filteredItems.map((item) => (
          <ProductCard key={item.slug} item={item} onSelect={setSelectedItem} />
        ))}
      </div>
      <ItemModal
        item={selectedItem}
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        onEstimate={(item) => {
          setSelectedItem(null);
          setEstimateItem(item);
        }}
      />
      <EstimateModal
        isOpen={Boolean(estimateItem)}
        item={estimateItem}
        onClose={() => setEstimateItem(null)}
      />
    </div>
  );
}

export function ProductCard({
  item,
  onSelect,
}: {
  item: GalleryItem;
  onSelect: (item: GalleryItem) => void;
}) {
  return (
    <article
      className="product-card"
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("button, a")) return;
        onSelect(item);
      }}
    >
      <button
        type="button"
        className="product-card__media"
        onClick={() => onSelect(item)}
        aria-label={`Open ${item.title} quick look`}
      >
        <Image src={item.image} alt={item.title} fill sizes="(min-width: 900px) 33vw, 100vw" />
        <span className="product-card__status">{item.label}</span>
      </button>
      <div className="product-card__body">
        <div>
          <p className="fine-label">{formatCategory(item.category)}</p>
          <h3>{item.title}</h3>
        </div>
        <p>{item.summary}</p>
        <div className="product-card__footer">
          <strong>{item.price}</strong>
          <button type="button" onClick={() => onSelect(item)}>
            Quick look
          </button>
        </div>
      </div>
    </article>
  );
}

export function ItemModal({
  item,
  isOpen,
  onClose,
  onEstimate,
}: {
  item: GalleryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEstimate: (item: GalleryItem) => void;
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      // This local render flag preserves the stone-panel exit animation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShouldRender(true);
      return;
    }
    const timeout = window.setTimeout(() => setShouldRender(false), 520);
    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  useEffect(() => {
    if (!shouldRender) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [shouldRender]);

  if (!shouldRender || !item || typeof document === "undefined") return null;

  return createPortal(
    <div className="modal-stage" role="dialog" aria-modal="true" aria-label={`${item.title} details`}>
      <button className={`modal-scrim ${isOpen ? "is-open" : "is-closing"}`} onClick={onClose} aria-label="Close details" />
      <div className="modal-book">
        <section className={`modal-slab modal-slab--image ${isOpen ? "stone-left-in" : "stone-left-out"}`}>
          <button type="button" className="close-button close-button--first-panel" onClick={onClose} aria-label="Close details">
            x
          </button>
          <Image src={item.gallery?.[0] ?? item.image} alt={item.title} fill sizes="50vw" />
          <div className="modal-slab__caption">
            <span>{item.label}</span>
            <strong>{item.price}</strong>
          </div>
        </section>
        <section className={`modal-slab modal-slab--copy ${isOpen ? "stone-right-in" : "stone-right-out"}`}>
          <div className="modal-head">
            <div>
              <p className="fine-label">{formatCategory(item.category)}</p>
              <h2>{item.title}</h2>
            </div>
            <button className="close-button" onClick={onClose} aria-label="Close details">
              x
            </button>
          </div>
          <p className="modal-description">{item.description}</p>
          <div className="included-grid">
            <div>
              <h3>Included</h3>
              <ul>
                {item.included.slice(0, 5).map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Add-ons</h3>
              <ul>
                {item.addOns.slice(0, 5).map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="modal-actions">
            <button className="stone-button" onClick={() => onEstimate(item)}>
              Request an estimate
            </button>
            <Link className="ghost-button" href={`/featured/${item.slug}`}>
              View full details
            </Link>
          </div>
        </section>
      </div>
    </div>,
    document.body,
  );
}

export function EstimateModal({
  isOpen,
  item,
  onClose,
}: {
  isOpen: boolean;
  item?: GalleryItem | null;
  onClose: () => void;
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback">("idle");

  useEffect(() => {
    if (isOpen) {
      // This local render flag preserves the stone-panel exit animation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShouldRender(true);
      setStatus("idle");
      setSelectedAddOns((item ?? catalogItems[0]).addOns.slice(0, 2));
      return;
    }
    const timeout = window.setTimeout(() => setShouldRender(false), 520);
    return () => window.clearTimeout(timeout);
  }, [isOpen, item]);

  useEffect(() => {
    if (!shouldRender) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [shouldRender]);

  if (!shouldRender || typeof document === "undefined") return null;

  const activeItem = item ?? catalogItems[0];
  const addOns = Array.from(new Set([...(activeItem.addOns ?? []), ...addOnLibrary])).slice(0, 8);

  const toggleAddOn = (addOn: string) => {
    setSelectedAddOns((current) =>
      current.includes(addOn)
        ? current.filter((entry) => entry !== addOn)
        : [...current, addOn],
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus("fallback");
      const formData = new FormData(form);
      const body = Array.from(formData.entries())
        .map(([key, value]) => `${key}: ${value}`)
        .join("\n");
      window.location.href = `mailto:${ESTIMATE_EMAIL}?subject=${encodeURIComponent(
        `Modern Media Walls estimate request: ${activeItem.title}`,
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    try {
      await emailjs.sendForm(serviceId, templateId, form, { publicKey });
      setStatus("sent");
    } catch {
      setStatus("fallback");
    }
  };

  return createPortal(
    <div className="modal-stage" role="dialog" aria-modal="true" aria-label="Estimate request">
      <button className={`modal-scrim ${isOpen ? "is-open" : "is-closing"}`} onClick={onClose} aria-label="Close estimate form" />
      <form className="modal-book estimate-book" onSubmit={handleSubmit}>
        <section className={`modal-slab estimate-summary ${isOpen ? "stone-left-in" : "stone-left-out"}`}>
          <button type="button" className="close-button close-button--first-panel" onClick={onClose} aria-label="Close estimate form">
            x
          </button>
          <div className="monogram-watermark">
            <Image src="/modern-media-walls-lockup.png" alt="" fill sizes="220px" />
          </div>
          <p className="fine-label">Your starting point</p>
          <h2>{activeItem.title}</h2>
          <p>{activeItem.summary}</p>
          <input type="hidden" name="selected_model" value={activeItem.title} />
          <input type="hidden" name="to_email" value={ESTIMATE_EMAIL} />
          <input type="hidden" name="selected_range" value={activeItem.price} />
          <input type="hidden" name="selected_addons" value={selectedAddOns.join(", ")} />
          <div className="estimate-total">
            <span>Planning range</span>
            <strong>{activeItem.price}</strong>
          </div>
          <FireplaceOffer compact />
          <div className="addon-list">
            {addOns.map((addOn) => (
              <label key={addOn} className="addon-check">
                <input
                  type="checkbox"
                  checked={selectedAddOns.includes(addOn)}
                  onChange={() => toggleAddOn(addOn)}
                />
                <span>{addOn}</span>
              </label>
            ))}
          </div>
        </section>
        <section className={`modal-slab estimate-form ${isOpen ? "stone-right-in" : "stone-right-out"}`}>
          <div className="modal-head">
            <div>
              <p className="fine-label">Contact</p>
              <h2>Tell us about your project.</h2>
            </div>
            <button type="button" className="close-button" onClick={onClose} aria-label="Close estimate form">
              x
            </button>
          </div>
          <div className="form-grid">
            <label>
              Name
              <input name="name" required placeholder="Your name" />
            </label>
            <label>
              Email
              <input name="email" type="email" required placeholder="you@example.com" />
            </label>
            <label>
              Phone
              <input name="phone" placeholder="Your phone number" />
            </label>
            <label>
              City
              <input name="city" placeholder="Project city" />
            </label>
            <label>
              Timeline
              <select name="timeline" defaultValue="Planning now">
                <option>Planning now</option>
                <option>Within 30 days</option>
                <option>1-3 months</option>
                <option>Exploring ideas</option>
              </select>
            </label>
            <label>
              Preferred contact
              <select name="preferred_contact" defaultValue="Email">
                <option>Email</option>
                <option>Phone</option>
                <option>Text</option>
              </select>
            </label>
          </div>
          <BookingOptions />
          <label className="message-field">
            Notes
            <textarea
              name="message"
              rows={4}
              defaultValue={`I am interested in ${activeItem.title}. Selected add-ons: ${selectedAddOns.join(", ") || "none yet"}.`}
            />
          </label>
          <button className="stone-button" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send request"}
          </button>
          {status === "sent" && <p className="form-note">Request received. We’ll follow up to discuss your project and next steps.</p>}
          {status === "fallback" && <p className="form-note">Your request hasn’t been sent. If an email draft opened, send it from your email app. Otherwise, email <a href={`mailto:${ESTIMATE_EMAIL}`}>{ESTIMATE_EMAIL}</a> with your project details.</p>}
        </section>
      </form>
    </div>,
    document.body,
  );
}

export function ContractorModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback">("idle");

  useEffect(() => {
    if (isOpen) {
      // This local render flag preserves the stone-panel exit animation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShouldRender(true);
      setStatus("idle");
      return;
    }
    const timeout = window.setTimeout(() => setShouldRender(false), 520);
    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  useEffect(() => {
    if (!shouldRender) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [shouldRender]);

  if (!shouldRender || typeof document === "undefined") return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus("fallback");
      const formData = new FormData(form);
      const body = Array.from(formData.entries())
        .map(([key, value]) => `${key}: ${value}`)
        .join("\n");
      window.location.href = `mailto:${ESTIMATE_EMAIL}?subject=${encodeURIComponent(
        "Modern installation network signup",
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    try {
      await emailjs.sendForm(serviceId, templateId, form, { publicKey });
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("fallback");
    }
  };

  return createPortal(
    <div className="modal-stage" role="dialog" aria-modal="true" aria-label="Contractor network signup">
      <button className={`modal-scrim ${isOpen ? "is-open" : "is-closing"}`} onClick={onClose} aria-label="Close contractor form" />
      <form className="modal-book contractor-book" onSubmit={handleSubmit}>
        <section className={`modal-slab contractor-summary ${isOpen ? "stone-left-in" : "stone-left-out"}`}>
          <button type="button" className="close-button close-button--first-panel" onClick={onClose} aria-label="Close contractor form">
            x
          </button>
          <div className="monogram-watermark">
            <Image src="/modern-media-walls-lockup.png" alt="" fill sizes="220px" />
          </div>
          <p className="fine-label">{contractorProgram.eyebrow}</p>
          <h2>{contractorProgram.heading}</h2>
          <p>{contractorProgram.summary}</p>
          <div className="contractor-discounts" aria-label="Contractor discounts">
            {contractorProgram.discounts.map((discount) => (
              <div key={discount.label}>
                <strong>{discount.amount}</strong>
                <span>{discount.label}</span>
              </div>
            ))}
          </div>
          <div className="contractor-benefits">
            {contractorProgram.benefits.map((benefit) => (
              <span key={benefit}>{benefit}</span>
            ))}
          </div>
          <div className="contractor-awards" aria-label="Contractor award categories">
            {contractorProgram.awards.map((award) => (
              <strong key={award}>{award}</strong>
            ))}
          </div>
        </section>
        <section className={`modal-slab estimate-form contractor-form ${isOpen ? "stone-right-in" : "stone-right-out"}`}>
          <div className="modal-head">
            <div>
              <p className="fine-label">Contractor application</p>
              <h2>Apply to the network.</h2>
            </div>
            <button type="button" className="close-button" onClick={onClose} aria-label="Close contractor form">
              x
            </button>
          </div>
          <p className="modal-description">{contractorProgram.closing}</p>
          <input type="hidden" name="signup_type" value="Contractor network" />
          <input type="hidden" name="to_email" value={ESTIMATE_EMAIL} />
          <input
            type="hidden"
            name="contractor_discounts"
            value={contractorProgram.discounts
              .map((discount) => `${discount.amount} ${discount.label}`)
              .join("; ")}
          />
          <div className="form-grid">
            <label>
              Name
              <input name="name" required autoComplete="name" placeholder="Your name" />
            </label>
            <label>
              Phone
              <input name="phone" required autoComplete="tel" placeholder="Your phone number" />
            </label>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
            </label>
            <label>
              City and state
              <input name="city_state" required autoComplete="address-level2" placeholder="Newark, NJ" />
            </label>
          </div>
          <label className="message-field">
            Service area
            <textarea
              name="operating_region"
              rows={4}
              required
              placeholder="Tell us the counties, towns, or radius you usually cover."
            />
          </label>
          <button className="stone-button" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Apply to join"}
          </button>
          {status === "sent" && <p className="form-note">Application received. We’ll review your service area and contact you if there’s a fit.</p>}
          {status === "fallback" && <p className="form-note">Your request hasn’t been sent. If an email draft opened, send it from your email app. Otherwise, email <a href={`mailto:${ESTIMATE_EMAIL}`}>{ESTIMATE_EMAIL}</a> with your project details.</p>}
        </section>
      </form>
    </div>,
    document.body,
  );
}

export function InvestorModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback">("idle");

  useEffect(() => {
    if (isOpen) {
      // This local render flag preserves the stone-panel exit animation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShouldRender(true);
      setStatus("idle");
      return;
    }
    const timeout = window.setTimeout(() => setShouldRender(false), 520);
    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  useEffect(() => {
    if (!shouldRender) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [shouldRender]);

  if (!shouldRender || typeof document === "undefined") return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus("fallback");
      const body = Array.from(new FormData(form).entries())
        .map(([key, value]) => `${key}: ${value}`)
        .join("\n");
      window.location.href = `mailto:${ESTIMATE_EMAIL}?subject=${encodeURIComponent(
        "Modern developer and investor inquiry",
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    try {
      await emailjs.sendForm(serviceId, templateId, form, { publicKey });
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("fallback");
    }
  };

  return createPortal(
    <div className="modal-stage" role="dialog" aria-modal="true" aria-label="Developer and real estate investor inquiry">
      <button className={`modal-scrim ${isOpen ? "is-open" : "is-closing"}`} onClick={onClose} aria-label="Close developer inquiry form" />
      <form className="modal-book investor-book" onSubmit={handleSubmit}>
        <section className={`modal-slab investor-summary ${isOpen ? "stone-left-in" : "stone-left-out"}`}>
          <button type="button" className="close-button close-button--first-panel" onClick={onClose} aria-label="Close developer inquiry form">
            x
          </button>
          <p className="fine-label">Development partnerships</p>
          <h2>Plan media walls for your properties.</h2>
          <p>
            From a single renovation to multiple units, Modern helps you choose
            models, define finish packages, and coordinate installation
            around your project.
          </p>
          <div className="investor-modal-points">
            <span>Portfolio and multi-unit planning</span>
            <span>Defined models, options, and finish packages</span>
            <span>Design and installation coordination</span>
          </div>
          <p className="investor-direct-contact">
            Prefer email? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </section>
        <section className={`modal-slab estimate-form investor-form ${isOpen ? "stone-right-in" : "stone-right-out"}`}>
          <div className="modal-head">
            <div>
              <p className="fine-label">Your project</p>
              <h2>Tell us what you&apos;re building.</h2>
            </div>
            <button type="button" className="close-button" onClick={onClose} aria-label="Close developer inquiry form">
              x
            </button>
          </div>
          <input type="hidden" name="inquiry_type" value="Developer or real estate investor" />
          <input type="hidden" name="to_email" value={ESTIMATE_EMAIL} />
          <div className="form-grid">
            <label>
              Name
              <input name="name" required autoComplete="name" placeholder="Your name" />
            </label>
            <label>
              Company
              <input name="company" autoComplete="organization" placeholder="Company or portfolio" />
            </label>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
            </label>
            <label>
              Phone
              <input name="phone" autoComplete="tel" placeholder="Your phone number" />
            </label>
            <label>
              Property type
              <select name="property_type" defaultValue="Single-family development">
                <option>Single-family development</option>
                <option>Multi-family property</option>
                <option>Fix and flip</option>
                <option>Rental portfolio</option>
                <option>Commercial or hospitality</option>
              </select>
            </label>
            <label>
              Number of units
              <input name="unit_count" inputMode="numeric" placeholder="1, 12, 50..." />
            </label>
            <label>
              Project location
              <input name="project_market" required placeholder="City and state" />
            </label>
            <label>
              Timeline
              <select name="timeline" defaultValue="Planning now">
                <option>Planning now</option>
                <option>Within 30 days</option>
                <option>1-3 months</option>
                <option>3-6 months</option>
                <option>Still exploring</option>
              </select>
            </label>
          </div>
          <label className="message-field">
            Project goals
            <textarea name="message" rows={4} required placeholder="Tell us about the property, planned work, preferred finishes, and budget." />
          </label>
          <button className="stone-button" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Request a project call"}
          </button>
          {status === "sent" && <p className="form-note">Inquiry sent. We&apos;ll follow up about the project.</p>}
          {status === "fallback" && <p className="form-note">Your request hasn’t been sent. If an email draft opened, send it from your email app. Otherwise, email <a href={`mailto:${ESTIMATE_EMAIL}`}>{ESTIMATE_EMAIL}</a> with your project details.</p>}
        </section>
      </form>
    </div>,
    document.body,
  );
}

export function ContactModal({
  isOpen,
  onClose,
  onEstimate,
  onContractor,
}: {
  isOpen: boolean;
  onClose: () => void;
  onEstimate: () => void;
  onContractor: () => void;
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      // Keep the panel mounted long enough for the stone-panel entrance animation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShouldRender(true);
      return;
    }
    const timeout = window.setTimeout(() => setShouldRender(false), 520);
    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  useEffect(() => {
    if (!shouldRender) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [shouldRender]);

  if (!shouldRender || typeof document === "undefined") return null;

  return createPortal(
    <div className="modal-stage" role="dialog" aria-modal="true" aria-label="Contact Modern Media Walls">
      <button className={`modal-scrim ${isOpen ? "is-open" : "is-closing"}`} onClick={onClose} aria-label="Close contact panel" />
      <div className="modal-book contact-book">
        <section className={`modal-slab contact-summary ${isOpen ? "stone-left-in" : "stone-left-out"}`}>
          <button type="button" className="close-button close-button--first-panel" onClick={onClose} aria-label="Close contact panel">x</button>
          <div className="monogram-watermark">
            <Image src="/modern-media-walls-lockup.png" alt="" fill sizes="220px" />
          </div>
          <p className="fine-label">Direct contact</p>
          <h2>Let’s make the room work.</h2>
          <p>
            Whether you’re planning one finished media wall, a larger property
            project, or quality installation work, we can start with a clear
            conversation.
          </p>
          <div className="contact-paths" aria-label="Ways to work with Modern Media Walls">
            <div>
              <strong>Homeowners</strong>
              <span>Talk through your room, budget, finishes, and next steps.</span>
            </div>
            <div>
              <strong>Contractor partnerships</strong>
              <span>Apply for partner pricing, installation opportunities, and recognition.</span>
            </div>
            <div>
              <strong>Developers and investors</strong>
              <span>Plan a consistent media-wall package for one property or multiple units.</span>
            </div>
          </div>
        </section>
        <section className={`modal-slab contact-actions-panel ${isOpen ? "stone-right-in" : "stone-right-out"}`}>
          <div className="modal-head">
            <div>
              <p className="fine-label">Choose your next move</p>
              <h2>Start here.</h2>
            </div>
            <button type="button" className="close-button" onClick={onClose} aria-label="Close contact panel">x</button>
          </div>
          <p className="modal-description">Use whichever path is easiest. We’ll get the right details in front of the right person.</p>
          <div className="contact-action-list">
            <a className="contact-action contact-action--primary" href={`mailto:${ESTIMATE_EMAIL}`}>
              <span className="fine-label">Email estimates</span>
              <strong>{ESTIMATE_EMAIL}</strong>
              <small>Send your room details, inspiration, or project questions.</small>
            </a>
            <a className="contact-action" href={`tel:${PHONE_NUMBER}`}>
              <span className="fine-label">Call or text</span>
              <strong>{PHONE_DISPLAY}</strong>
              <small>Best for a quick question or a consultation conversation.</small>
            </a>
            <button type="button" className="contact-action contact-action--button" onClick={onEstimate}>
              <span className="fine-label">Homeowners and design planning</span>
              <strong>Request an estimate ↗</strong>
              <small>Choose a model, add options, and share the project with us.</small>
            </button>
            <button type="button" className="contact-action contact-action--button" onClick={onContractor}>
              <span className="fine-label">Installer network</span>
              <strong>Explore contractor partnerships ↗</strong>
              <small>Apply to join the network and learn about partner opportunities.</small>
            </button>
          </div>
          <p className="contact-secondary">General email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
        </section>
      </div>
    </div>,
    document.body,
  );
}

function Footer({ footerRef, onEstimate, onContact }: { footerRef: React.RefObject<HTMLElement | null>; onEstimate: () => void; onContact: () => void }) {
  const scrollHome = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__identity">
          <button type="button" className="footer-crest" onClick={scrollHome} aria-label="Scroll to top">
            <span className="footer-crest__arrow" aria-hidden="true" />
            <Image src="/modern-media-walls-lockup.png" alt="" width={944} height={694} />
          </button>
        </div>
        <div className="site-footer__contact">
          <a className="site-footer__phone" href={`tel:${PHONE_NUMBER}`}>{PHONE_DISPLAY}</a>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <span>Call or text · Consultations by appointment</span>
        </div>
        <div className="site-footer__actions">
          <div className="footer-primary-actions">
            <button type="button" className="footer-link" onClick={onContact}>
              <FooterIcon kind="contact" />
              Contact
            </button>
            <button className="stone-button footer-estimate-button" onClick={onEstimate}>
              Request an estimate
            </button>
          </div>
          <div className="footer-secondary-row">
            <nav className="footer-links" aria-label="Footer links">
            <Link href="/" className="footer-link footer-entry-link" aria-label="Return to the entry experience">
              <span aria-hidden="true">↺</span>
              Entry
            </Link>
            <button type="button" className="footer-link" onClick={scrollHome}>
              <FooterIcon kind="home" />
              Home
            </button>
            <button type="button" className="footer-link footer-social" aria-label="Instagram — coming soon">
              <FooterIcon kind="instagram" />
              Instagram
            </button>
            <button type="button" className="footer-link footer-social" aria-label="TikTok — coming soon">
              <FooterIcon kind="tiktok" />
              TikTok
            </button>
            </nav>
            <div className="footer-legal" aria-label="Legal links">
              <Link href="/privacy">Privacy</Link>
              <span aria-hidden="true">·</span>
              <Link href="/terms">Terms</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterIcon({ kind }: { kind: "home" | "instagram" | "facebook" | "tiktok" | "contact" }) {
  if (kind === "home") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 11.4 12 5l8 6.4" />
        <path d="M6.5 10.8V19h11v-8.2" />
      </svg>
    );
  }

  if (kind === "instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4.5" y="4.5" width="15" height="15" rx="4.2" />
        <circle cx="12" cy="12" r="3.5" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === "facebook") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M13.6 19v-6h2.5l.4-2.7h-2.9V8.6c0-.8.3-1.4 1.5-1.4H16V4.8c-.4-.1-1-.2-1.9-.2-2 0-3.4 1.2-3.4 3.6v2.1H8.5V13h2.2v6" />
      </svg>
    );
  }

  if (kind === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14.2 4.5v9.3a3.7 3.7 0 1 1-3-3.6" />
        <path d="M14.2 4.5c.5 1.9 1.7 3 3.8 3.2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 7.5h15v9h-15z" />
      <path d="m5.2 8.1 6.8 5.1 6.8-5.1" />
    </svg>
  );
}

export function formatCategory(category: ProductCategory) {
  return category
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
