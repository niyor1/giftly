import { useState, useCallback, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Heart, Share2, Trash2, Plus, X, Search } from "lucide-react";
import Toast from "../components/Toast";
import GiftCard from "../components/GiftCard";
import Dialog from "../components/Dialog";
import { giftIdeas } from "../data/mockData";
import useWishlist from "../hooks/useWishlist";
import { parsePriceRange, sanitizeUrl } from "../utils/helpers";

// ─── Empty state ────────────────────────────────────────────────────

function EmptyState({ onSearch }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-20 text-center">
      <Heart size={36} className="text-accent" aria-hidden="true" />
      <h2 className="mt-4 text-2xl font-bold text-text">Nothing saved yet</h2>
      <p className="mx-auto mt-2 max-w-md leading-relaxed text-text-secondary">
        Tap the heart on any gift to save it here.
      </p>
      <button
        onClick={onSearch}
        className="mt-6 flex items-center gap-2 rounded-xl bg-primary-hover px-8 py-3 text-base font-bold text-white transition-colors hover:bg-text"
      >
        <Search size={18} />
        Search for gifts
      </button>
    </div>
  );
}

// ─── Create / rename modal ──────────────────────────────────────────

function NameModal({ open, onClose, onSubmit, initialName = "", title }) {
  const [name, setName] = useState(initialName);

  // Reset local state when modal opens with a new name preset
  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) {
      onSubmit(trimmed);
      setName("");
    }
  };

  return (
    <Dialog label={title} onClose={onClose}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-text">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-text-muted hover:text-text"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Dad's Birthday"
            aria-label="Wishlist name"
            autoFocus
            className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-text placeholder-text-muted focus:border-primary/40 focus:outline-none"
          />
          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:text-text"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              {initialName ? "Save" : "Create"}
            </button>
          </div>
        </form>
    </Dialog>
  );
}

// ─── Confirm dialog ─────────────────────────────────────────────────

function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <Dialog label={title} onClose={onCancel}>
        <h2 className="text-lg font-bold text-text">{title}</h2>
        <p className="mt-3 text-text-secondary">{message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-text-secondary transition-all hover:text-text"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
            }}
            className="rounded-lg bg-red-700 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-800"
          >
            Clear all
          </button>
        </div>
    </Dialog>
  );
}

// ─── Page ───────────────────────────────────────────────────────────

const DEFAULT_LIST_NAME = "My Wishlist";

export default function Wishlist() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { wishlists, setWishlists, activeId, setActiveId, createList, deleteList, removeItem, clearAllItems } = useWishlist();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState("success");

  // Load shared wishlist items from URL params on mount
  // Format: /wishlist?items=1,2,3 → adds those giftIdeas to active list
  useEffect(() => {
    const itemIds = searchParams.get("items") || "";
    const ids = itemIds.split(",").filter(Boolean).map(Number);
    const gifts = giftIdeas.filter(gift => ids.includes(gift.id));
    // Live products have no catalogue ID. Their shared details travel in the URL fragment.
    const payload = new URLSearchParams(window.location.hash.slice(1)).get("gifts");
    if (payload) {
      try {
        const shared = JSON.parse(payload);
        if (Array.isArray(shared)) {
          for (const item of shared) {
            if (typeof item?.title !== "string" || typeof item.id !== "string") continue;
            const productLink = sanitizeUrl(item.productLink);
            gifts.push({ id: item.id, title: item.title, productLink, price: typeof item.price === "string" ? item.price : null,
              retailer: typeof item.retailer === "string" ? item.retailer : null });
          }
        }
      } catch { /* An incomplete share link can still contain valid catalogue IDs. */ }
    }

    if (gifts.length === 0) return;

    setWishlists((prev) => {
      // Create default list if none exists
      if (!prev) {
        return { activeId: "default", lists: { default: { name: DEFAULT_LIST_NAME, items: gifts } } };
      }
      const list = prev.lists[prev.activeId];
      if (!list) return prev;
      // Merge: skip duplicates by gift id
      const existingIds = new Set(list.items.map((i) => i.id));
      const newItems = gifts.filter((g) => !existingIds.has(g.id));
      if (newItems.length === 0) return prev;
      return { ...prev, lists: { ...prev.lists, [prev.activeId]: { ...list, items: [...list.items, ...newItems] } } };
    });

    setToastMsg(`Added ${gifts.length} gift${gifts.length > 1 ? "s" : ""} from shared list!`);
    setToastType("success");

    // Clean URL — remove items param without triggering another effect run
    navigate("/wishlist", { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = (name) => {
    createList(name);
    setShowCreateModal(false);
    setToastMsg(`"${name}" created!`);
    setToastType("success");
  };

  const handleDeleteList = (id) => {
    deleteList(id);
    setToastMsg("Wishlist deleted");
    setToastType("info");
  };

  const handleClearAll = () => {
    clearAllItems();
    setShowConfirmClear(false);
    setToastMsg("Wishlist cleared");
    setToastType("info");
  };

  // Navigate to search (home)
  const handleSearch = useCallback(() => {
    navigate("/");
  }, [navigate]);

  // Share wishlist — copy URL with item IDs encoded in params
  const handleShare = useCallback(async () => {
    const activeList = wishlists?.lists?.[activeId];
    if (!activeList || !activeList.items.length) return;

    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set("list", activeId);
    const catalogue = activeList.items.filter(item => typeof item.id === "number");
    if (catalogue.length) url.searchParams.set("items", catalogue.map(item => item.id).join(","));
    const live = activeList.items.filter(item => typeof item.id === "string")
      .map(({ id, title, productLink, price, retailer }) => ({ id, title, productLink, price, retailer }));
    if (live.length) url.hash = new URLSearchParams({ gifts: JSON.stringify(live) }).toString();

    try {
      await navigator.clipboard.writeText(url.href);
      setToastMsg("Wishlist link copied!");
      setToastType("info");
    } catch {
      setToastMsg("Could not copy link.");
      setToastType("error");
    }
  }, [wishlists, activeId]);

  // Price range for current wishlist
  const priceRange = useMemo(() => {
    const activeList = wishlists?.lists?.[activeId];
    if (!activeList || !activeList.items.length) return null;

    let minTotal = Infinity;
    let maxTotal = -Infinity;
    let hasData = false;

    activeList.items.forEach((item) => {
      const [min, max] = parsePriceRange(item.priceRange);
      if (min !== null) {
        minTotal = Math.min(minTotal, min);
        hasData = true;
      }
      if (max !== null) {
        maxTotal = Math.max(maxTotal, max);
        hasData = true;
      }
    });

    return hasData ? { min: minTotal === Infinity ? null : minTotal, max: maxTotal === -Infinity ? null : maxTotal } : null;
  }, [wishlists, activeId]);

  const activeList = wishlists?.lists?.[activeId];
  const listCount = wishlists ? Object.keys(wishlists.lists).length : 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-text sm:text-4xl">
            Your wishlist
          </h1>
          {priceRange && (
            <p className="mt-2 text-text-secondary">
              Price range:{" "}
              <span className="font-semibold text-text">
                £{priceRange.min} – £{priceRange.max}
              </span>{" "}
              · {activeList?.items.length || 0} item{activeList?.items.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        <div className="flex w-full sm:w-auto flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {activeList && activeList.items.length > 0 && <button
            onClick={handleShare}
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Share2 size={16} />
            Share wishlist
          </button>}
          {activeList && activeList.items.length > 0 && (
            <button
              onClick={() => setShowConfirmClear(true)}
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:border-red-500/40 hover:text-red-700"
            >
              <Trash2 size={16} />
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Wishlist tabs */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
          {Object.entries(wishlists?.lists ?? {}).map(([id, list]) => (
            <div key={id} className="flex items-center gap-1">
              <button
                aria-pressed={activeId === id}
                onClick={() => setActiveId(id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${
                  activeId === id
                    ? "bg-primary-subtle text-primary-hover"
                    : "text-text-secondary hover:text-text hover:bg-surface-hover"
                }`}
              >
                {list.name}
              </button>
              {listCount > 1 && (
                <button
                  onClick={() => handleDeleteList(id)}
                  className="rounded p-1 text-text-muted hover:text-red-700 transition-colors"
                  aria-label={`Delete ${list.name}`}
                  title={`Delete ${list.name}`}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-sm font-medium text-text-muted transition-all hover:border-primary/40 hover:text-primary"
          >
            <Plus size={16} />
            New list
          </button>
      </div>

      {/* Content */}
      {!activeList || !activeList.items.length ? (
        <EmptyState onSearch={handleSearch} />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {activeList.items.map((gift) => (
            <GiftCard key={gift.id} gift={gift} isWishlisted onWishlistToggle={() => removeItem(gift.id)} />
          ))}
        </div>
      )}

      {/* Create / rename modal */}
      <NameModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreate}
        title="Create new wishlist"
      />

      {/* Confirm clear dialog */}
      <ConfirmDialog
        open={showConfirmClear}
        title="Clear this wishlist?"
        message={`This will remove all ${activeList?.items.length || 0} items from "${activeList?.name}".`}
        onConfirm={handleClearAll}
        onCancel={() => setShowConfirmClear(false)}
      />

      {/* Toast */}
      <Toast message={toastMsg} type={toastType} onDismiss={() => setToastMsg("")} />
    </div>
  );
}
