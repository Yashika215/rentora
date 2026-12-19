import React, { useState, useMemo, useEffect } from 'react';
import { Product, PRODUCTS, OCCASIONS } from '../data/catalog';
import { ProductCard } from './ProductCard';
import { CartItem } from '../types';
import { Search, ArrowUpDown, X, SlidersHorizontal } from 'lucide-react';

const MAX_CATALOG_RENTAL_PRICE = 2500;

interface MaterialGroup {
  id: string;
  label: string;
  keywords: string[];
}

const MATERIAL_GROUPS: MaterialGroup[] = [
  { id: 'silk', label: 'Silk & Zari', keywords: ['silk', 'banarasi', 'zari', 'organza', 'jacquard'] },
  { id: 'velvet', label: 'Velvet', keywords: ['velvet'] },
  { id: 'satin', label: 'Satin & Lamé', keywords: ['satin', 'lamé', 'lame'] },
  { id: 'wool', label: 'Wool', keywords: ['wool'] },
  { id: 'cotton-linen', label: 'Cotton & Linen', keywords: ['cotton', 'linen'] },
  { id: 'georgette', label: 'Georgette', keywords: ['georgette'] },
  { id: 'leather', label: 'Leather & Suede', keywords: ['leather', 'suede', 'nappa', 'calfskin', 'leatherette'] },
  { id: 'jewelry-metal', label: 'Gold, Pearls & Metals', keywords: ['gold', 'pearl', 'silver', 'brass', 'kundan', 'crystal', 'steel', 'alloy', 'rhodium'] },
  { id: 'acrylic-acetate', label: 'Acrylic, Acetate & Poly', keywords: ['acrylic', 'acetate', 'polyester'] },
];

const PRICE_RANGE_PRESETS = [
  { id: 'all', label: 'All Prices', min: 0, max: MAX_CATALOG_RENTAL_PRICE },
  { id: 'under-600', label: 'Under ₹600', min: 0, max: 600 },
  { id: '600-1200', label: '₹600 – ₹1,200', min: 600, max: 1200 },
  { id: '1200-1600', label: '₹1,200 – ₹1,600', min: 1200, max: 1600 },
  { id: '1600-2500', label: '₹1,600 – ₹2,500', min: 1600, max: MAX_CATALOG_RENTAL_PRICE },
];

interface ProductGridProps {
  activeCategory?: 'all' | 'her' | 'him' | 'accessory';
  onCategoryChange?: (category: 'all' | 'her' | 'him' | 'accessory') => void;
  initialCategory?: 'all' | 'her' | 'him' | 'accessory';
  selectedOccasionFilter?: string | null;
  selectedAestheticFilter?: string[];
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  onAddToCart: (item: CartItem) => void;
  onOpenDetail: (product: Product) => void;
  onCompleteMyLook: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: (id: string) => boolean;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  activeCategory: propActiveCategory,
  onCategoryChange,
  initialCategory = 'all',
  selectedOccasionFilter = null,
  selectedAestheticFilter = [],
  searchQuery = '',
  onSearchQueryChange,
  onAddToCart,
  onOpenDetail,
  onCompleteMyLook,
  onToggleWishlist,
  isWishlisted,
}) => {
  const [internalCategory, setInternalCategory] = useState<'all' | 'her' | 'him' | 'accessory'>(
    propActiveCategory || initialCategory || 'all'
  );
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc'>('recommended');
  const [occasionFilter, setOccasionFilter] = useState<string>(selectedOccasionFilter || 'all');
  const [designerFilter, setDesignerFilter] = useState<string>('all');
  const [materialFilter, setMaterialFilter] = useState<string>('all');
  const [priceMinInput, setPriceMinInput] = useState<string>('0');
  const [priceMaxInput, setPriceMaxInput] = useState<string>(String(MAX_CATALOG_RENTAL_PRICE));
  const [localSearch, setLocalSearch] = useState<string>(searchQuery || '');

  const priceMin =
    priceMinInput.trim() === ''
      ? 0
      : Math.max(0, Math.min(MAX_CATALOG_RENTAL_PRICE, Number(priceMinInput) || 0));
  const priceMax =
    priceMaxInput.trim() === ''
      ? MAX_CATALOG_RENTAL_PRICE
      : Math.max(0, Math.min(MAX_CATALOG_RENTAL_PRICE, Number(priceMaxInput) || 0));

  // Synchronize category with parent prop or initial category
  useEffect(() => {
    if (propActiveCategory !== undefined) {
      setInternalCategory(propActiveCategory);
    } else if (initialCategory !== undefined) {
      setInternalCategory(initialCategory);
    }
  }, [propActiveCategory, initialCategory]);

  useEffect(() => {
    setOccasionFilter(selectedOccasionFilter || 'all');
  }, [selectedOccasionFilter]);

  useEffect(() => {
    setLocalSearch(searchQuery || '');
  }, [searchQuery]);

  const activeCategory = propActiveCategory !== undefined ? propActiveCategory : internalCategory;

  const handleCategorySelect = (cat: 'all' | 'her' | 'him' | 'accessory') => {
    setInternalCategory(cat);
    if (onCategoryChange) {
      onCategoryChange(cat);
    }
  };

  const handleSearchInput = (val: string) => {
    setLocalSearch(val);
    if (onSearchQueryChange) {
      onSearchQueryChange(val);
    }
  };

  // Unique sorted designer list from catalog with counts
  const designerOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of PRODUCTS) {
      counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, []);

  // Material groups with catalog counts
  const materialOptions = useMemo(() => {
    return MATERIAL_GROUPS.map((group) => {
      const count = PRODUCTS.filter((item) => {
        const fabricLower = item.fabric.toLowerCase();
        return group.keywords.some((kw) => fabricLower.includes(kw));
      }).length;
      return { ...group, count };
    }).filter((g) => g.count > 0);
  }, []);

  // Determine current price preset match
  const activePricePreset = useMemo(() => {
    const matched = PRICE_RANGE_PRESETS.find((p) => p.min === priceMin && p.max === priceMax);
    return matched ? matched.id : 'custom';
  }, [priceMin, priceMax]);

  const handlePricePresetChange = (presetId: string) => {
    const preset = PRICE_RANGE_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setPriceMinInput(String(preset.min));
      setPriceMaxInput(String(preset.max));
    }
  };

  const effectivePriceMin = Math.min(priceMin, priceMax);
  const effectivePriceMax = Math.max(priceMin, priceMax);
  const isPriceFiltered = effectivePriceMin > 0 || effectivePriceMax < MAX_CATALOG_RENTAL_PRICE;
  const effectiveSearch = localSearch.trim();

  const hasActiveFilters =
    occasionFilter !== 'all' ||
    activeCategory !== 'all' ||
    designerFilter !== 'all' ||
    materialFilter !== 'all' ||
    isPriceFiltered ||
    effectiveSearch !== '';

  const handleResetAllFilters = () => {
    setOccasionFilter('all');
    setDesignerFilter('all');
    setMaterialFilter('all');
    setPriceMinInput('0');
    setPriceMaxInput(String(MAX_CATALOG_RENTAL_PRICE));
    handleCategorySelect('all');
    handleSearchInput('');
  };

  const filteredProducts = useMemo(() => {
    const selectedMaterialGroup = MATERIAL_GROUPS.find((m) => m.id === materialFilter);

    return PRODUCTS.filter((item) => {
      // Category filter (For Her, For Him, Accessories, or All)
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }

      // Occasion filter
      if (occasionFilter !== 'all' && !item.occasions.includes(occasionFilter)) {
        return false;
      }

      // Designer filter
      if (designerFilter !== 'all' && item.brand !== designerFilter) {
        return false;
      }

      // Material filter
      if (selectedMaterialGroup) {
        const fabricLower = item.fabric.toLowerCase();
        const matchesMaterial = selectedMaterialGroup.keywords.some((kw) => fabricLower.includes(kw));
        if (!matchesMaterial) return false;
      }

      // Aesthetic filter (if user selected in AestheticSection)
      if (selectedAestheticFilter && selectedAestheticFilter.length > 0) {
        const hasAestheticMatch = item.aesthetic.some((a) => selectedAestheticFilter.includes(a));
        if (!hasAestheticMatch) return false;
      }

      // Price range filter (4-day rental price)
      if (item.rentalPrice4Days < effectivePriceMin || item.rentalPrice4Days > effectivePriceMax) {
        return false;
      }

      // Search query (matches name, designer, material, subCategory, aesthetic, occasion, color, description)
      if (effectiveSearch !== '') {
        const q = effectiveSearch.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesBrand = item.brand.toLowerCase().includes(q);
        const matchesFabric = item.fabric.toLowerCase().includes(q);
        const matchesSub = item.subCategory.toLowerCase().includes(q);
        const matchesCategory = item.category.toLowerCase().includes(q);
        const matchesColor = item.colors.some((c) => c.name.toLowerCase().includes(q));
        const matchesAesthetic = item.aesthetic.some((a) => a.toLowerCase().includes(q));
        const matchesOccasion = item.occasions.some((o) => o.toLowerCase().includes(q));
        const matchesDesc = item.description.toLowerCase().includes(q);
        if (
          !matchesName &&
          !matchesBrand &&
          !matchesFabric &&
          !matchesSub &&
          !matchesCategory &&
          !matchesColor &&
          !matchesAesthetic &&
          !matchesOccasion &&
          !matchesDesc
        ) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') {
        const diff = a.rentalPrice4Days - b.rentalPrice4Days;
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      }
      if (sortBy === 'price-desc') {
        const diff = b.rentalPrice4Days - a.rentalPrice4Days;
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      }
      // Recommended sort with deterministic tie-breaker across JS engines and screen sizes
      const trendingDiff = (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0);
      if (trendingDiff !== 0) return trendingDiff;
      return a.id.localeCompare(b.id);
    });
  }, [
    activeCategory,
    occasionFilter,
    designerFilter,
    materialFilter,
    selectedAestheticFilter,
    effectivePriceMin,
    effectivePriceMax,
    effectiveSearch,
    sortBy,
  ]);

  const activeMaterialLabel = MATERIAL_GROUPS.find((m) => m.id === materialFilter)?.label;
  const activeOccasionLabel = OCCASIONS.find((o) => o.id === occasionFilter)?.name;

  return (
    <section id="collections" className="py-16 bg-[#EEE4DA] dark:bg-[#140B0D] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-[#4D0E13] dark:text-[#E8C5C0] mb-2">
              <span>👗</span>
              <span>The RENTORA Closet</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2D1517] dark:text-[#F5ECE4] tracking-tight">
              Curated Designer Rentals
            </h2>
            <p className="text-sm text-[#5e5460] dark:text-[#C8B5B2] mt-1">
              Explore authentic luxury lehengas, gowns, regal sherwanis, and matching accessories.
            </p>
          </div>

          {/* Quick Category Segmented Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#1E1215] rounded-full border border-[#C8A49F]/40 dark:border-[#C8A49F]/25 shadow-xs overflow-x-auto scrollbar-none max-w-full">
            {[
              { id: 'all', label: 'All Collections' },
              { id: 'her', label: 'For Her 🎀' },
              { id: 'him', label: 'For Him 👔' },
              { id: 'accessory', label: 'Accessories ✨' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleCategorySelect(tab.id as any)}
                className={`px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCategory === tab.id
                    ? 'bg-[#4D0E13] dark:bg-[#6A1A21] text-white shadow-xs'
                    : 'text-[#5e5460] dark:text-[#C8B5B2] hover:text-[#4D0E13] dark:hover:text-[#F5ECE4] hover:bg-[#EEE4DA]/50 dark:hover:bg-[#28171B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Extended Search & Filter Bar */}
        <div className="bg-white dark:bg-[#1E1215] rounded-2xl p-4 sm:p-5 mb-6 border border-[#C8A49F]/30 dark:border-[#C8A49F]/25 shadow-xs space-y-4">
          
          {/* Row 1: Grid Search Input & Sort */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4D0E13] dark:text-[#E8C5C0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Search outfits, materials (silk, velvet...), designers, colors..."
                aria-label="Search outfits by name, material, designer, or occasion"
                className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm bg-[#FAF5F0] dark:bg-[#241418] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 rounded-xl text-[#2D1517] dark:text-[#F5ECE4] placeholder-[#5e5460]/70 dark:placeholder-[#C8B5B2]/65 focus:outline-none focus:ring-2 focus:ring-[#4D0E13]/40 dark:focus:ring-[#E8C5C0]/40 transition-colors"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => handleSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#5e5460] dark:text-[#C8B5B2] hover:text-[#4D0E13] dark:hover:text-[#F5ECE4] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
              <div className="flex items-center gap-1.5 text-xs">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#5e5460] dark:text-[#C8B5B2]" />
                <span className="text-[#5e5460] dark:text-[#C8B5B2] font-medium">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products"
                  className="text-xs bg-[#EEE4DA] dark:bg-[#241418] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 rounded-lg px-2.5 py-2 text-[#2D1517] dark:text-[#F5ECE4] focus:outline-none font-medium cursor-pointer"
                >
                  <option value="recommended">Featured / Trending</option>
                  <option value="price-asc">Rental: Low to High</option>
                  <option value="price-desc">Rental: High to Low</option>
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="text-xs text-[#4D0E13] dark:text-[#E8C5C0] underline font-semibold cursor-pointer whitespace-nowrap"
                >
                  Reset all
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Occasion, Designer, Material & Price Range Filters */}
          <div className="pt-3 border-t border-[#C8A49F]/20 dark:border-[#C8A49F]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            
            {/* Designer Dropdown */}
            <div className="lg:col-span-3 flex flex-col gap-1">
              <label htmlFor="filter-designer" className="text-[11px] text-[#5e5460] dark:text-[#C8B5B2] font-semibold uppercase tracking-wider">
                Designer / Label
              </label>
              <select
                id="filter-designer"
                value={designerFilter}
                onChange={(e) => setDesignerFilter(e.target.value)}
                className="w-full text-xs bg-[#EEE4DA]/75 dark:bg-[#241418] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 rounded-lg px-2.5 py-2 text-[#2D1517] dark:text-[#F5ECE4] focus:outline-none focus:border-[#4D0E13] dark:focus:border-[#E8C5C0] cursor-pointer"
              >
                <option value="all">All Designers ({designerOptions.length})</option>
                {designerOptions.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Material Dropdown */}
            <div className="lg:col-span-3 flex flex-col gap-1">
              <label htmlFor="filter-material" className="text-[11px] text-[#5e5460] dark:text-[#C8B5B2] font-semibold uppercase tracking-wider">
                Material / Fabric
              </label>
              <select
                id="filter-material"
                value={materialFilter}
                onChange={(e) => setMaterialFilter(e.target.value)}
                className="w-full text-xs bg-[#EEE4DA]/75 dark:bg-[#241418] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 rounded-lg px-2.5 py-2 text-[#2D1517] dark:text-[#F5ECE4] focus:outline-none focus:border-[#4D0E13] dark:focus:border-[#E8C5C0] cursor-pointer"
              >
                <option value="all">All Materials</option>
                {materialOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} ({m.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Occasion Dropdown */}
            <div className="lg:col-span-2 flex flex-col gap-1">
              <label htmlFor="filter-occasion" className="text-[11px] text-[#5e5460] dark:text-[#C8B5B2] font-semibold uppercase tracking-wider">
                Occasion
              </label>
              <select
                id="filter-occasion"
                value={occasionFilter}
                onChange={(e) => setOccasionFilter(e.target.value)}
                className="w-full text-xs bg-[#EEE4DA]/75 dark:bg-[#241418] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 rounded-lg px-2.5 py-2 text-[#2D1517] dark:text-[#F5ECE4] focus:outline-none focus:border-[#4D0E13] dark:focus:border-[#E8C5C0] cursor-pointer"
              >
                <option value="all">All Occasions</option>
                {OCCASIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range Filter (Preset + Min/Max 4-Day Rent) */}
            <div className="sm:col-span-2 lg:col-span-4 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label htmlFor="filter-price-preset" className="text-[11px] text-[#5e5460] dark:text-[#C8B5B2] font-semibold uppercase tracking-wider">
                  Price Range (4-Day Rent)
                </label>
                <span className="text-[11px] font-mono font-bold tabular-nums text-[#4D0E13] dark:text-[#E8C5C0]">
                  ₹{effectivePriceMin.toLocaleString()} – ₹{effectivePriceMax.toLocaleString()}
                </span>
              </div>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <select
                  id="filter-price-preset"
                  value={activePricePreset}
                  onChange={(e) => handlePricePresetChange(e.target.value)}
                  className="flex-1 min-w-[110px] text-xs bg-[#EEE4DA]/75 dark:bg-[#241418] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 rounded-lg px-2.5 py-2 text-[#2D1517] dark:text-[#F5ECE4] focus:outline-none focus:border-[#4D0E13] dark:focus:border-[#E8C5C0] cursor-pointer"
                >
                  {PRICE_RANGE_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                  {activePricePreset === 'custom' && (
                    <option value="custom">Custom Range</option>
                  )}
                </select>

                <div className="flex items-center gap-1 shrink-0">
                  <div className="relative">
                    <span className="text-[11px] text-[#5e5460] dark:text-[#C8B5B2] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">₹</span>
                    <input
                      type="number"
                      min={0}
                      max={MAX_CATALOG_RENTAL_PRICE}
                      step={50}
                      placeholder="0"
                      value={priceMinInput}
                      onChange={(e) => setPriceMinInput(e.target.value)}
                      onBlur={() => setPriceMinInput(String(priceMin))}
                      aria-label="Minimum 4-day rental price"
                      title="Minimum price (₹)"
                      className="w-20 pl-5 pr-1.5 py-2 text-xs font-mono tabular-nums bg-[#EEE4DA]/75 dark:bg-[#241418] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 rounded-lg text-[#2D1517] dark:text-[#F5ECE4] focus:outline-none focus:border-[#4D0E13] dark:focus:border-[#E8C5C0]"
                    />
                  </div>
                  <span className="text-xs text-[#5e5460] dark:text-[#C8B5B2]">–</span>
                  <div className="relative">
                    <span className="text-[11px] text-[#5e5460] dark:text-[#C8B5B2] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">₹</span>
                    <input
                      type="number"
                      min={0}
                      max={MAX_CATALOG_RENTAL_PRICE}
                      step={50}
                      placeholder={String(MAX_CATALOG_RENTAL_PRICE)}
                      value={priceMaxInput}
                      onChange={(e) => setPriceMaxInput(e.target.value)}
                      onBlur={() => setPriceMaxInput(String(priceMax))}
                      aria-label="Maximum 4-day rental price"
                      title="Maximum price (₹)"
                      className="w-20 pl-5 pr-1.5 py-2 text-xs font-mono tabular-nums bg-[#EEE4DA]/75 dark:bg-[#241418] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 rounded-lg text-[#2D1517] dark:text-[#F5ECE4] focus:outline-none focus:border-[#4D0E13] dark:focus:border-[#E8C5C0]"
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Results Count & Interactive Active Filter Dismiss Buttons */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5e5460] dark:text-[#C8B5B2]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#4D0E13] dark:text-[#E8C5C0]" />
            <span>
              Showing <strong className="font-mono tabular-nums text-[#2D1517] dark:text-[#F5ECE4]">{filteredProducts.length}</strong> of{' '}
              <span className="font-mono tabular-nums">{PRODUCTS.length}</span> curated pieces
            </span>
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              {effectiveSearch && (
                <button
                  type="button"
                  onClick={() => handleSearchInput('')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1215] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 text-[#4D0E13] dark:text-[#E8C5C0] font-medium hover:border-[#4D0E13] cursor-pointer"
                >
                  <span>Search: "{effectiveSearch}"</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {designerFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setDesignerFilter('all')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1215] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 text-[#4D0E13] dark:text-[#E8C5C0] font-medium hover:border-[#4D0E13] cursor-pointer"
                >
                  <span>Designer: {designerFilter}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {activeMaterialLabel && (
                <button
                  type="button"
                  onClick={() => setMaterialFilter('all')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1215] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 text-[#4D0E13] dark:text-[#E8C5C0] font-medium hover:border-[#4D0E13] cursor-pointer"
                >
                  <span>Material: {activeMaterialLabel}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {activeOccasionLabel && (
                <button
                  type="button"
                  onClick={() => setOccasionFilter('all')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1215] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 text-[#4D0E13] dark:text-[#E8C5C0] font-medium hover:border-[#4D0E13] cursor-pointer"
                >
                  <span>Occasion: {activeOccasionLabel}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {isPriceFiltered && (
                <button
                  type="button"
                  onClick={() => {
                    setPriceMinInput('0');
                    setPriceMaxInput(String(MAX_CATALOG_RENTAL_PRICE));
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1215] border border-[#C8A49F]/40 dark:border-[#C8A49F]/30 text-[#4D0E13] dark:text-[#E8C5C0] font-medium hover:border-[#4D0E13] cursor-pointer"
                >
                  <span>Price: ₹{effectivePriceMin}–₹{effectivePriceMax}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Product Cards Grid - Identical product list and order across mobile, tablet, desktop */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onOpenDetail={onOpenDetail}
                onCompleteMyLook={onCompleteMyLook}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={isWishlisted(product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-[#1E1215] rounded-2xl border border-dashed border-[#C8A49F]/50 dark:border-[#C8A49F]/30 p-8">
            <span className="text-4xl mb-3 block">🎀</span>
            <h3 className="font-serif text-xl font-bold text-[#2D1517] dark:text-[#F5ECE4]">
              No matching products found with these filters.
            </h3>
            <p className="text-sm text-[#5e5460] dark:text-[#C8B5B2] mt-1 max-w-md mx-auto">
              Try widening your price range, switching material or designer filters, or clearing your search query.
            </p>
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="mt-4 px-5 py-2.5 rounded-full bg-[#4D0E13] dark:bg-[#6A1A21] text-white text-xs font-semibold hover:bg-[#3b172b] dark:hover:bg-[#7D2129] transition-all cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

