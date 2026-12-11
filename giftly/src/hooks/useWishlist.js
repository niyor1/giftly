import { useState, useCallback, useEffect } from "react";

import { loadFlatIds, saveFlatIds, loadNamedLists, saveNamedLists } from "../utils/helpers";
import { giftIdeas } from "../data/mockData";

function productId(gift) {
  return gift.id ?? gift.productLink ?? JSON.stringify([gift.retailer, gift.title]);
}

// ─── Hook ─────────────────────────────────────────────────────────────

export default function useWishlists() {
  // Flat IDs (backward compat — Home page heart icons)
  const [ids, setIds] = useState(loadFlatIds);

  // Named wishlists
  const [wishlists, setWishlists] = useState(() => {
    const stored = loadNamedLists();
    if (stored?.lists && Object.keys(stored.lists).length) return stored;
    const items = giftIdeas.filter((gift) => ids.has(gift.id));
    return items.length ? { activeId: "default", lists: { default: { name: "My Wishlist", items } } } : null;
  });
  const activeId = wishlists?.activeId || "default";
  const setActiveId = (id) => setWishlists(prev => prev?.lists[id] ? { ...prev, activeId: id } : prev);

  const hasProduct = (gift) => Boolean(wishlists?.lists[activeId]?.items.some(item => item.id === productId(gift)));

  const toggleProduct = (gift) => {
    const id = productId(gift);
    setWishlists(prev => {
      const current = prev ?? { activeId: "default", lists: { default: { name: "My Wishlist", items: [] } } };
      const list = current.lists[current.activeId];
      const items = list.items.some(item => item.id === id)
        ? list.items.filter(item => item.id !== id)
        : [...list.items, { ...gift, id }];
      return { ...current, lists: { ...current.lists, [current.activeId]: { ...list, items } } };
    });
  };

  // Persist flat IDs to localStorage whenever they change
  useEffect(() => {
    saveFlatIds(ids);
  }, [ids]);

  // Persist named wishlists to localStorage whenever they change
  useEffect(() => {
    if (wishlists) {
      saveNamedLists(wishlists);
    }
  }, [wishlists]);

  // toggle: add/remove gift ID from flat store (backward compat)
  const toggle = useCallback((giftId) => {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(giftId)) {
        next.delete(giftId);
      } else {
        next.add(giftId);
      }
      return next;
    });
  }, []);

  // has: check flat IDs and named lists
  const has = useCallback(
    (giftId) => {
      if (ids.has(giftId)) return true;
      if (!wishlists?.lists) return false;
      return Object.values(wishlists.lists).some((list) =>
        list.items.some((i) => i.id === giftId)
      );
    },
    [ids, wishlists]
  );

  // clear: clear flat IDs only
  const clear = useCallback(() => {
    setIds(new Set());
  }, []);

  // ─── Named list CRUD ──────────────────────────────────────────────

  const createList = useCallback((name) => {
    const id = `list_${Date.now()}`;
    setWishlists((prev) => {
      if (!prev) return { activeId: id, lists: { [id]: { name, items: [] } } };
      return { ...prev, activeId: id, lists: { ...prev.lists, [id]: { name, items: [] } } };
    });
  }, []);

  const deleteList = useCallback((idToDelete) => {
    setWishlists((prev) => {
      if (!prev || Object.keys(prev.lists).length <= 1) return prev;
      const { [idToDelete]: _removed, ...rest } = prev.lists;
      const newActive = prev.activeId === idToDelete ? Object.keys(rest)[0] : prev.activeId;
      return { ...prev, lists: rest, activeId: newActive };
    });
  }, []);

  const addItem = useCallback(
    (gift) => {
      setWishlists((prev) => {
        if (!prev || !prev.lists[prev.activeId]) return prev;
        const list = prev.lists[prev.activeId];
        if (list.items.some((i) => i.id === gift.id)) return prev; // already saved
        return {
          ...prev,
          lists: { ...prev.lists, [prev.activeId]: { ...list, items: [...list.items, gift] } },
        };
      });
    },
    []
  );

  const removeItem = useCallback(
    (giftId) => {
      setWishlists((prev) => {
        if (!prev || !prev.lists[prev.activeId]) return prev;
        const list = prev.lists[prev.activeId];
        return {
          ...prev,
          lists: {
            ...prev.lists,
            [prev.activeId]: { ...list, items: list.items.filter((i) => i.id !== giftId) },
          },
        };
      });
    },
    []
  );

  const clearAllItems = useCallback(() => {
    setWishlists((prev) => {
      if (!prev || !prev.lists[prev.activeId]) return prev;
      const list = prev.lists[prev.activeId];
      return { ...prev, lists: { ...prev.lists, [prev.activeId]: { ...list, items: [] } } };
    });
  }, []);

  return {
    ids, wishlists, setWishlists, activeId, setActiveId, hasProduct, toggleProduct,
    toggle, has, clear,
    createList, deleteList, addItem, removeItem, clearAllItems,
  };
}
