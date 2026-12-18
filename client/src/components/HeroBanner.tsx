import { Sparkles } from 'lucide-react';

interface HeroBannerProps {
  onSelectPromo: (code: string) => void;
  totalProducts: number;
}

export function HeroBanner({ onSelectPromo, totalProducts }: HeroBannerProps) {
  const promos = [
    { code: 'AU2026', label: 'AU2026 (15% Student)' },
    { code: 'NOVA10', label: 'NOVA10 (10% Off)' },
    { code: 'SALE20', label: 'SALE20 (20% Flash)' },
  ];

  return (
    <section className="hero" id="top">
      <div>
        <div className="hero-tag">
          <Sparkles size={14} />
          NovaStore React Storefront • {totalProducts} Curated Tech Products
        </div>
        <h1>Next-Gen Tech, Built for Creators &amp; Students.</h1>
        <p>
          Explore flagship laptops, studio audio, smartphones, and creator gear.
          Click any promo code below to apply it directly to your cart state.
        </p>

        <div className="promo-chips">
          {promos.map((promo) => (
            <button
              key={promo.code}
              type="button"
              className="promo-chip"
              onClick={() => onSelectPromo(promo.code)}
            >
              Apply <strong>{promo.label}</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
