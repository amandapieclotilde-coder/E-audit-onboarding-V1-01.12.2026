import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Crosshair,
  GitBranch,
  Layers,
  MousePointerClick,
  RotateCcw,
  Search,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import {
  DEMO_CATEGORY_LABELS,
  DemoCategoryId,
  DemoTourItem,
  PRODUCT_DEMO_ITEMS,
} from '../data/productDemoTour';
import { MainPageId } from './PageNavigationBar';

interface ProductDemoTourProps {
  isOpen: boolean;
  activePageId: MainPageId;
  onNavigatePage: (pageId: MainPageId) => void;
  onClose: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

type AutoPlacement = 'right' | 'left' | 'bottom' | 'top' | 'overlap';

interface UnifiedLayoutBox {
  top: number;
  left: number;
  width: number;
  height: number;
  placement: AutoPlacement;
}

type ResizeEdge = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';

const MIN_PANEL_W = 420;
const MIN_PANEL_H = 300;

function clamp(val: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(max, val));
}

function measureSelectorRect(selector?: string): SpotlightRect | null {
  if (!selector || typeof document === 'undefined') return null;
  const el = document.querySelector(selector);
  if (!(el instanceof HTMLElement)) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const pad = 6;
  const top = Math.max(0, rect.top - pad);
  const left = Math.max(0, rect.left - pad);
  const right = Math.min(window.innerWidth, rect.right + pad);
  const bottom = Math.min(window.innerHeight, rect.bottom + pad);
  return {
    top,
    left,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

/**
 * Calcule un facteur d'occupation propre à chaque composant (autour de 70% de l'espace libre)
 * afin que la largeur et la hauteur varient réellement d'un composant à l'autre.
 */
function getComponentRatioProfile(item: DemoTourItem): {
  ratioW: number;
  ratioH: number;
} {
  const kindBase: Record<DemoTourItem['kind'], { w: number; h: number }> = {
    page: { w: 0.5, h: 0.75 },
    button: { w: 0.58, h: 0.56 },
    subcomponent: { w: 0.64, h: 0.62 },
    component: { w: 0.7, h: 0.68 },
    special: { w: 0.72, h: 0.7 },
    workflow: { w: 0.73, h: 0.71 },
    mission_step: { w: 0.75, h: 0.74 },
  };

  const base = kindBase[item.kind];
  const textLen =
    item.description.length + item.fonctionnement.length + item.pourquoi.length;
  const tableCount = item.missionTables?.length ?? 0;
  const extraCount = item.extraSections?.length ?? 0;
  const corrCount = item.correlations.length;

  // Légère variation déterministe par composant (±0.06) selon la richesse de contenu
  const hashOffset =
    ((item.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 7) - 3) *
    0.012;

  const ratioW = clamp(
    base.w +
      Math.min(0.06, tableCount * 0.008 + extraCount * 0.015 + corrCount * 0.004) +
      hashOffset,
    0.54,
    0.78,
  );

  const ratioH = clamp(
    base.h +
      Math.min(0.07, tableCount * 0.01 + textLen / 9000 + extraCount * 0.015) +
      hashOffset,
    0.5,
    0.76,
  );

  return { ratioW, ratioH };
}

function computeUnifiedDemoLayout(
  rect: SpotlightRect | null,
  item: DemoTourItem,
  vw: number,
  vh: number,
): UnifiedLayoutBox {
  const margin = 12;
  const gap = 14;

  // Règle EXEMPLE DEMO 4 : Pour toutes les pages, 50% largeur et 75% hauteur
  if (!rect || item.kind === 'page') {
    const w = clamp(Math.round(vw * 0.5), Math.min(MIN_PANEL_W, vw - 2 * margin), vw - 2 * margin);
    const h = clamp(Math.round(vh * 0.75), Math.min(MIN_PANEL_H, vh - 2 * margin), vh - 2 * margin);
    return {
      width: w,
      height: h,
      left: Math.max(margin, vw - w - 20),
      top: Math.max(margin, Math.round((vh - h) / 2)),
      placement: 'overlap',
    };
  }

  const { ratioW, ratioH } = getComponentRatioProfile(item);

  const spaceRight = vw - (rect.left + rect.width) - gap - margin;
  const spaceLeft = rect.left - gap - margin;
  const spaceBottom = vh - (rect.top + rect.height) - gap - margin;
  const spaceTop = rect.top - gap - margin;

  const availFullW = vw - 2 * margin;
  const availFullH = vh - 2 * margin;

  interface Candidate extends UnifiedLayoutBox {
    score: number;
  }

  const candidates: Candidate[] = [];
  const targetCenterX = rect.left + rect.width / 2;
  const targetCenterY = rect.top + rect.height / 2;

  // Droite sans superposition (ex. EXEMPLE DEMO 1)
  if (spaceRight >= MIN_PANEL_W && availFullH >= MIN_PANEL_H) {
    const w = clamp(Math.round(spaceRight * ratioW), MIN_PANEL_W, spaceRight);
    const h = clamp(Math.round(availFullH * ratioH), MIN_PANEL_H, availFullH);
    const left = rect.left + rect.width + gap;
    const top = clamp(Math.round(targetCenterY - h / 2), margin, vh - h - margin);
    candidates.push({
      placement: 'right',
      left,
      top,
      width: w,
      height: h,
      score: w * h * 1.06,
    });
  }

  // Gauche sans superposition
  if (spaceLeft >= MIN_PANEL_W && availFullH >= MIN_PANEL_H) {
    const w = clamp(Math.round(spaceLeft * ratioW), MIN_PANEL_W, spaceLeft);
    const h = clamp(Math.round(availFullH * ratioH), MIN_PANEL_H, availFullH);
    const left = rect.left - gap - w;
    const top = clamp(Math.round(targetCenterY - h / 2), margin, vh - h - margin);
    candidates.push({
      placement: 'left',
      left,
      top,
      width: w,
      height: h,
      score: w * h * 1.05,
    });
  }

  // Bas sans superposition
  if (spaceBottom >= MIN_PANEL_H && availFullW >= MIN_PANEL_W) {
    const w = clamp(Math.round(availFullW * ratioW), MIN_PANEL_W, availFullW);
    const h = clamp(Math.round(spaceBottom * ratioH), MIN_PANEL_H, spaceBottom);
    const top = rect.top + rect.height + gap;
    const left = clamp(Math.round(targetCenterX - w / 2), margin, vw - w - margin);
    candidates.push({
      placement: 'bottom',
      left,
      top,
      width: w,
      height: h,
      score: w * h,
    });
  }

  // Haut sans superposition (ex. EXEMPLE DEMO 3 : s'étend largement vers la gauche et le haut)
  if (spaceTop >= MIN_PANEL_H && availFullW >= MIN_PANEL_W) {
    const w = clamp(Math.round(availFullW * ratioW), MIN_PANEL_W, availFullW);
    const h = clamp(Math.round(spaceTop * ratioH), MIN_PANEL_H, spaceTop);
    const top = rect.top - gap - h;
    // Aligner côté cible mais laisser s'étendre vers la gauche ou le côté libre
    const preferredLeft =
      targetCenterX > vw / 2 ? rect.left + rect.width - w : rect.left;
    const left = clamp(Math.round(preferredLeft), margin, vw - w - margin);
    candidates.push({
      placement: 'top',
      left,
      top,
      width: w,
      height: h,
      score: w * h,
    });
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    return {
      top: best.top,
      left: best.left,
      width: best.width,
      height: best.height,
      placement: best.placement,
    };
  }

  // Règle EXEMPLE DEMO 5 : S'il est impossible de ne pas se superposer au composant,
  // le menu doit occuper 60% LARGEUR et 50% HAUTEUR
  const w = clamp(
    Math.round(vw * 0.6),
    Math.min(MIN_PANEL_W, availFullW),
    availFullW,
  );
  const h = clamp(
    Math.round(vh * 0.5),
    Math.min(MIN_PANEL_H, availFullH),
    availFullH,
  );
  const placeBottom = targetCenterY <= vh * 0.6;
  const placeRight = targetCenterX <= vw * 0.6;

  return {
    width: w,
    height: h,
    left: placeRight ? vw - w - 16 : 16,
    top: placeBottom ? vh - h - 16 : 16,
    placement: 'overlap',
  };
}

export function ProductDemoTour({
  isOpen,
  activePageId,
  onNavigatePage,
  onClose,
}: ProductDemoTourProps) {
  const [selectedId, setSelectedId] = useState<string>(PRODUCT_DEMO_ITEMS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<DemoCategoryId | 'all'>('all');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    nom: true,
    description: true,
    pourquoi: false,
    fonctionnement: false,
    correlations: false,
    tables: true,
  });
  const [pickMode, setPickMode] = useState<boolean>(false);
  const [hoveredDemoId, setHoveredDemoId] = useState<string | null>(null);
  const [hoveredRect, setHoveredRect] = useState<SpotlightRect | null>(null);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1440, h: 900 },
  );

  const [manualBox, setManualBox] = useState<UnifiedLayoutBox | null>(null);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);

  const resizeRef = useRef<{
    edge: ResizeEdge;
    startX: number;
    startY: number;
    startBox: UnifiedLayoutBox;
  } | null>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    startBox: UnifiedLayoutBox;
  } | null>(null);

  const wasOpenRef = useRef<boolean>(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      const pageItem = PRODUCT_DEMO_ITEMS.find(
        (i) => i.kind === 'page' && i.pageId === activePageId,
      );
      if (pageItem) {
        setSelectedId(pageItem.id);
        setOpenGroups((prev) => ({ ...prev, [pageItem.groupId]: true }));
      }
      setManualBox(null);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, activePageId]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCT_DEMO_ITEMS.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.nom.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.groupTitle.toLowerCase().includes(q) ||
        (item.softwareName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [searchQuery, categoryFilter]);

  const activeIndex = useMemo(() => {
    const idx = filteredItems.findIndex((item) => item.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filteredItems, selectedId]);

  const activeItem: DemoTourItem =
    filteredItems[activeIndex] ??
    PRODUCT_DEMO_ITEMS.find((i) => i.id === selectedId) ??
    PRODUCT_DEMO_ITEMS[0];

  const groupedSummary = useMemo(() => {
    interface ComponentBlock {
      key: string;
      component: DemoTourItem | null;
      componentTitle: string;
      elements: DemoTourItem[];
    }
    interface PageSummaryGroup {
      groupId: string;
      groupTitle: string;
      items: DemoTourItem[];
      pageItems: DemoTourItem[];
      componentBlocks: ComponentBlock[];
    }

    const map = new Map<string, PageSummaryGroup>();
    const blockByGroupAndComp = new Map<string, ComponentBlock>();

    for (const item of filteredItems) {
      let group = map.get(item.groupId);
      if (!group) {
        group = {
          groupId: item.groupId,
          groupTitle: item.groupTitle,
          items: [],
          pageItems: [],
          componentBlocks: [],
        };
        map.set(item.groupId, group);
      }
      group.items.push(item);

      if (item.hierarchyLevel === 'page') {
        group.pageItems.push(item);
      } else if (item.hierarchyLevel === 'component') {
        const block: ComponentBlock = {
          key: item.id,
          component: item,
          componentTitle: item.title,
          elements: [],
        };
        group.componentBlocks.push(block);
        blockByGroupAndComp.set(`${item.groupId}::${item.id}`, block);
      } else {
        const parentKey = `${item.groupId}::${item.parentComponentId ?? 'root'}`;
        let block = blockByGroupAndComp.get(parentKey);
        if (!block) {
          const parentRef = PRODUCT_DEMO_ITEMS.find(
            (p) => p.id === item.parentComponentId,
          );
          block = {
            key: `virtual-${parentKey}`,
            component: null,
            componentTitle: parentRef?.title ?? 'Éléments du composant',
            elements: [],
          };
          group.componentBlocks.push(block);
          blockByGroupAndComp.set(parentKey, block);
        }
        block.elements.push(item);
      }
    }

    return Array.from(map.values());
  }, [filteredItems]);

  const selectItem = useCallback(
    (itemId: string) => {
      const found = PRODUCT_DEMO_ITEMS.find((i) => i.id === itemId);
      if (!found) return;
      setManualBox(null);
      setSelectedId(found.id);
      setOpenGroups((prev) => ({ ...prev, [found.groupId]: true }));
      if (found.pageId !== activePageId) {
        onNavigatePage(found.pageId);
      }
    },
    [activePageId, onNavigatePage],
  );

  // Sync open group & scroll target into view when activeItem changes
  useEffect(() => {
    if (!isOpen) return;
    setOpenGroups((prev) => ({ ...prev, [activeItem.groupId]: true }));

    const timer = window.setTimeout(() => {
      if (activeItem.targetSelector && activeItem.kind !== 'page') {
        const el = document.querySelector(activeItem.targetSelector);
        if (el instanceof HTMLElement) {
          el.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
            inline: 'nearest',
          });
        }
      }
      setSpotlightRect(
        activeItem.kind === 'page'
          ? null
          : measureSelectorRect(activeItem.targetSelector),
      );
    }, 120);

    return () => window.clearTimeout(timer);
  }, [isOpen, activeItem.id, activeItem.groupId, activeItem.kind, activeItem.targetSelector]);

  // Keep spotlight & viewport metrics aligned on scroll / resize / DOM updates
  useEffect(() => {
    if (!isOpen) return;

    const updateMetrics = () => {
      setViewport((prev) => {
        if (prev.w === window.innerWidth && prev.h === window.innerHeight) {
          return prev;
        }
        return { w: window.innerWidth, h: window.innerHeight };
      });

      if (activeItem.kind === 'page') {
        setSpotlightRect(null);
        return;
      }

      const next = measureSelectorRect(activeItem.targetSelector);
      setSpotlightRect((prev) => {
        if (!prev && !next) return prev;
        if (
          prev &&
          next &&
          Math.abs(prev.top - next.top) < 1 &&
          Math.abs(prev.left - next.left) < 1 &&
          Math.abs(prev.width - next.width) < 1 &&
          Math.abs(prev.height - next.height) < 1
        ) {
          return prev;
        }
        return next;
      });
    };

    updateMetrics();
    window.addEventListener('resize', updateMetrics);
    window.addEventListener('scroll', updateMetrics, true);

    const rafInterval = window.setInterval(updateMetrics, 250);

    return () => {
      window.removeEventListener('resize', updateMetrics);
      window.removeEventListener('scroll', updateMetrics, true);
      window.clearInterval(rafInterval);
    };
  }, [isOpen, activeItem.id, activeItem.kind, activeItem.targetSelector, activePageId]);

  // Keyboard navigation (Escape closes, ArrowLeft/ArrowRight navigates)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') {
          (target as HTMLElement).blur();
        }
        return;
      }
      if (e.key === 'Escape') {
        if (pickMode) {
          setPickMode(false);
          setHoveredDemoId(null);
          setHoveredRect(null);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' && activeIndex < filteredItems.length - 1) {
        e.preventDefault();
        selectItem(filteredItems[activeIndex + 1].id);
      } else if (e.key === 'ArrowLeft' && activeIndex > 0) {
        e.preventDefault();
        selectItem(filteredItems[activeIndex - 1].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, pickMode, activeIndex, filteredItems, selectItem, onClose]);

  // Interactive click-to-explain picker mode over real DOM components
  useEffect(() => {
    if (!isOpen || !pickMode) {
      setHoveredDemoId(null);
      setHoveredRect(null);
      return;
    }

    const findDemoElement = (
      target: EventTarget | null,
    ): { demoId: string; el: HTMLElement } | null => {
      if (!(target instanceof HTMLElement)) return null;
      if (target.closest('[data-demo-tour-ui="true"]')) return null;
      const el = target.closest('[data-demo-id]');
      if (!(el instanceof HTMLElement)) return null;
      const demoId = el.getAttribute('data-demo-id');
      if (!demoId) return null;
      return { demoId, el };
    };

    const handleMouseMove = (e: MouseEvent) => {
      const match = findDemoElement(e.target);
      if (!match) {
        setHoveredDemoId(null);
        setHoveredRect(null);
        return;
      }
      const rect = match.el.getBoundingClientRect();
      setHoveredDemoId(match.demoId);
      setHoveredRect({
        top: Math.max(0, rect.top - 4),
        left: Math.max(0, rect.left - 4),
        width: rect.width + 8,
        height: rect.height + 8,
      });
    };

    const handleClickCapture = (e: MouseEvent) => {
      const match = findDemoElement(e.target);
      if (!match) return;
      e.preventDefault();
      e.stopPropagation();

      const matchedItem =
        PRODUCT_DEMO_ITEMS.find((item) => item.id === match.demoId) ??
        PRODUCT_DEMO_ITEMS.find(
          (item) => item.targetSelector === `[data-demo-id="${match.demoId}"]`,
        );

      if (matchedItem) {
        setCategoryFilter('all');
        setSearchQuery('');
        selectItem(matchedItem.id);
        setPickMode(false);
        setHoveredDemoId(null);
        setHoveredRect(null);
      }
    };

    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('click', handleClickCapture, true);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      document.removeEventListener('click', handleClickCapture, true);
    };
  }, [isOpen, pickMode, selectItem]);

  const autoLayoutBox = useMemo(
    () => computeUnifiedDemoLayout(spotlightRect, activeItem, viewport.w, viewport.h),
    [spotlightRect, activeItem, viewport.w, viewport.h],
  );

  const layoutBox = manualBox ?? autoLayoutBox;

  // Gestion du redimensionnement dans les 4 sens (+ 4 coins) et du déplacement libre par l'en-tête
  useEffect(() => {
    if (!isOpen) return;

    const onPointerMove = (e: MouseEvent) => {
      const margin = 8;
      if (resizeRef.current) {
        const { edge, startX, startY, startBox } = resizeRef.current;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let { top, left, width, height } = startBox;
        const right = startBox.left + startBox.width;
        const bottom = startBox.top + startBox.height;

        if (edge.includes('e')) {
          width = clamp(startBox.width + dx, MIN_PANEL_W, viewport.w - left - margin);
        }
        if (edge.includes('s')) {
          height = clamp(startBox.height + dy, MIN_PANEL_H, viewport.h - top - margin);
        }
        if (edge.includes('w')) {
          const maxLeft = right - MIN_PANEL_W;
          const nextLeft = clamp(startBox.left + dx, margin, maxLeft);
          left = nextLeft;
          width = right - nextLeft;
        }
        if (edge.includes('n')) {
          const maxTop = bottom - MIN_PANEL_H;
          const nextTop = clamp(startBox.top + dy, margin, maxTop);
          top = nextTop;
          height = bottom - nextTop;
        }

        setManualBox({
          top: Math.round(top),
          left: Math.round(left),
          width: Math.round(width),
          height: Math.round(height),
          placement: startBox.placement,
        });
      } else if (dragRef.current) {
        const { startX, startY, startBox } = dragRef.current;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const left = clamp(startBox.left + dx, margin, viewport.w - startBox.width - margin);
        const top = clamp(startBox.top + dy, margin, viewport.h - startBox.height - margin);
        setManualBox({
          ...startBox,
          left: Math.round(left),
          top: Math.round(top),
        });
      }
    };

    const onPointerUp = () => {
      if (resizeRef.current || dragRef.current) {
        resizeRef.current = null;
        dragRef.current = null;
        setIsInteracting(false);
      }
    };

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
    };
  }, [isOpen, viewport.w, viewport.h]);

  const startResize = (edge: ResizeEdge, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resizeRef.current = {
      edge,
      startX: e.clientX,
      startY: e.clientY,
      startBox: layoutBox,
    };
    setIsInteracting(true);
  };

  const startDrag = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startBox: layoutBox,
    };
    setIsInteracting(true);
  };

  if (!isOpen) return null;

  const isPageTarget = activeItem.kind === 'page';
  const showBlurMask = !isPageTarget;
  const hasPrevious = activeIndex > 0;
  const hasNext = activeIndex < filteredItems.length - 1;

  const toggleAccordion = (sectionKey: string) => {
    setOpenAccordions((prev) => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };

  const setAllAccordions = (expanded: boolean) => {
    const next: Record<string, boolean> = {
      nom: expanded,
      description: expanded,
      pourquoi: expanded,
      fonctionnement: expanded,
      correlations: expanded,
      tables: expanded,
    };
    activeItem.extraSections?.forEach((sec) => {
      next[`extra-${sec.id}`] = expanded;
    });
    setOpenAccordions(next);
  };

  const hoveredItemTitle = hoveredDemoId
    ? (PRODUCT_DEMO_ITEMS.find((i) => i.id === hoveredDemoId) ??
        PRODUCT_DEMO_ITEMS.find(
          (i) => i.targetSelector === `[data-demo-id="${hoveredDemoId}"]`,
        ))?.title ?? hoveredDemoId
    : null;

  const sidebarWidthClass =
    layoutBox.width >= 760
      ? 'w-[260px]'
      : layoutBox.width >= 580
        ? 'w-[215px]'
        : 'w-[170px]';

  const placementLabel = manualBox
    ? 'Manuel'
    : activeItem.kind === 'page'
      ? 'Page · 50%×75%'
      : layoutBox.placement === 'right'
        ? 'Auto · Droite'
        : layoutBox.placement === 'left'
          ? 'Auto · Gauche'
          : layoutBox.placement === 'bottom'
            ? 'Auto · Bas'
            : layoutBox.placement === 'top'
              ? 'Auto · Haut'
              : 'Auto · 60%×50%';

  return (
    <>
      {/* 1. Effet de flou sélectif autour de l'élément présenté (désactivé pour les pages entières) */}
      {showBlurMask && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none"
        >
          {spotlightRect ? (
            <>
              <div
                className="fixed left-0 right-0 top-0 bg-black/50 backdrop-blur-[5px] transition-all duration-200"
                style={{ height: spotlightRect.top }}
              />
              <div
                className="fixed left-0 right-0 bottom-0 bg-black/50 backdrop-blur-[5px] transition-all duration-200"
                style={{ top: spotlightRect.top + spotlightRect.height }}
              />
              <div
                className="fixed left-0 bg-black/50 backdrop-blur-[5px] transition-all duration-200"
                style={{
                  top: spotlightRect.top,
                  height: spotlightRect.height,
                  width: spotlightRect.left,
                }}
              />
              <div
                className="fixed right-0 bg-black/50 backdrop-blur-[5px] transition-all duration-200"
                style={{
                  top: spotlightRect.top,
                  height: spotlightRect.height,
                  left: spotlightRect.left + spotlightRect.width,
                }}
              />
              <div
                className="fixed rounded-xl border-2 border-[#ff8fa8] shadow-[0_0_0_4px_rgba(123,30,58,0.28)] transition-all duration-200"
                style={{
                  top: spotlightRect.top,
                  left: spotlightRect.left,
                  width: spotlightRect.width,
                  height: spotlightRect.height,
                }}
              />
            </>
          ) : (
            <div className="fixed inset-0 bg-black/45 backdrop-blur-[4px] transition-opacity duration-200" />
          )}
        </div>
      )}

      {/* Encadré de survol en mode Pointeur */}
      {pickMode && hoveredRect && hoveredItemTitle && (
        <div
          aria-hidden="true"
          className="fixed z-[85] pointer-events-none rounded-xl border-2 border-dashed border-amber-400 bg-amber-400/10 transition-all duration-75"
          style={{
            top: hoveredRect.top,
            left: hoveredRect.left,
            width: hoveredRect.width,
            height: hoveredRect.height,
          }}
        >
          <span className="absolute -top-7 left-0 inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg whitespace-nowrap">
            <MousePointerClick className="h-3 w-3 text-amber-400" />
            <span>Expliquer : {hoveredItemTitle}</span>
          </span>
        </div>
      )}

      {/* 2. Composant unifié fusionné : Sommaire à gauche + Rubriques accordéon à droite
             Repositionné et redimensionné automatiquement + étirable dans les 4 sens */}
      <section
        data-demo-tour-ui="true"
        role="dialog"
        aria-label={`Product Demo Tour — ${activeItem.title}`}
        style={{
          top: layoutBox.top,
          left: layoutBox.left,
          width: layoutBox.width,
          height: layoutBox.height,
        }}
        className={`fixed z-[75] flex flex-col overflow-hidden rounded-2xl border border-[var(--ea-border-strong)] bg-[var(--ea-surface)] text-[var(--ea-fg)] shadow-2xl ${
          isInteracting ? 'transition-none select-none' : 'transition-all duration-200'
        }`}
      >
        {/* Poignées de redimensionnement sur les 4 bords + 4 coins */}
        <div
          aria-hidden="true"
          onMouseDown={(e) => startResize('n', e)}
          title="Étirer vers le haut"
          className="absolute inset-x-3 top-0 z-20 h-1.5 cursor-ns-resize hover:bg-[#ff8fa8]/60 transition-colors"
        />
        <div
          aria-hidden="true"
          onMouseDown={(e) => startResize('s', e)}
          title="Étirer vers le bas"
          className="absolute inset-x-3 bottom-0 z-20 h-1.5 cursor-ns-resize hover:bg-[#ff8fa8]/60 transition-colors"
        />
        <div
          aria-hidden="true"
          onMouseDown={(e) => startResize('w', e)}
          title="Étirer vers la gauche"
          className="absolute inset-y-3 left-0 z-20 w-1.5 cursor-ew-resize hover:bg-[#ff8fa8]/60 transition-colors"
        />
        <div
          aria-hidden="true"
          onMouseDown={(e) => startResize('e', e)}
          title="Étirer vers la droite"
          className="absolute inset-y-3 right-0 z-20 w-1.5 cursor-ew-resize hover:bg-[#ff8fa8]/60 transition-colors"
        />
        <div
          aria-hidden="true"
          onMouseDown={(e) => startResize('nw', e)}
          className="absolute left-0 top-0 z-30 h-3 w-3 cursor-nwse-resize"
        />
        <div
          aria-hidden="true"
          onMouseDown={(e) => startResize('ne', e)}
          className="absolute right-0 top-0 z-30 h-3 w-3 cursor-nesw-resize"
        />
        <div
          aria-hidden="true"
          onMouseDown={(e) => startResize('sw', e)}
          className="absolute bottom-0 left-0 z-30 h-3 w-3 cursor-nesw-resize"
        />
        <div
          aria-hidden="true"
          onMouseDown={(e) => startResize('se', e)}
          className="absolute bottom-0 right-0 z-30 h-3 w-3 cursor-nwse-resize"
        />

        {/* En-tête unifié (déplaçable à la souris) */}
        <div
          onMouseDown={startDrag}
          className="flex items-center justify-between gap-3 border-b border-[var(--ea-border)] bg-[#7B1E3A] px-4 py-2.5 text-white shrink-0 cursor-move"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
              {activeItem.kind === 'mission_step' ? (
                <Table2 className="h-4 w-4" />
              ) : activeItem.kind === 'workflow' ? (
                <GitBranch className="h-4 w-4" />
              ) : (
                <Layers className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-semibold leading-tight truncate">
                {activeItem.title}
              </h2>
              <p className="mt-0.5 text-[11px] text-white/80 truncate">
                {activeItem.breadcrumb} · {activeItem.kindLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden sm:inline-block font-mono text-[10px] text-white/75 tabular-nums whitespace-nowrap">
              {placementLabel} · {layoutBox.width}×{layoutBox.height}
            </span>

            {manualBox && (
              <button
                type="button"
                onClick={() => setManualBox(null)}
                title="Revenir au positionnement et dimensionnement automatique"
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-[11px] font-medium text-white hover:bg-white/25 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden md:inline">Auto</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPickMode((prev) => !prev)}
              title="Cliquer directement sur un élément de la page pour l'expliquer"
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                pickMode
                  ? 'bg-amber-400 text-zinc-950'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {pickMode ? 'Cliquez un élément' : 'Pointer'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le Product Demo"
              title="Fermer le Product Demo (Échap)"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 text-white transition-colors hover:bg-white/25 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Corps unifié en 2 colonnes : Sommaire à gauche + Rubriques accordéon à droite */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Colonne gauche : Sommaire hiérarchique */}
          <aside
            aria-label="Sommaire du Product Demo"
            className={`flex shrink-0 flex-col border-r border-[var(--ea-border)] bg-[var(--ea-bg)] ${sidebarWidthClass}`}
          >
            <div className="space-y-1.5 border-b border-[var(--ea-border)] p-2 shrink-0">
              <div className="flex items-center justify-between gap-1 px-0.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ea-fg)]">
                  <Sparkles className="h-3 w-3 text-[var(--ea-prose-accent)]" />
                  <span>Sommaire</span>
                </span>
                <span className="font-mono text-[10px] text-[var(--ea-fg-muted)] tabular-nums whitespace-nowrap">
                  {filteredItems.length > 0
                    ? `${activeIndex + 1}/${filteredItems.length}`
                    : '0/0'}
                </span>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--ea-fg-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full rounded-lg border border-[var(--ea-border)] bg-[var(--ea-surface)] py-1 pl-6 pr-2 text-[11px] text-[var(--ea-fg)] placeholder:text-[var(--ea-fg-muted)] focus:border-[#7B1E3A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1">
                {(['all', 'pages', 'special', 'workflow', 'logiciels'] as const).map(
                  (cat) => {
                    const active = categoryFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#7B1E3A] text-white'
                            : 'bg-[var(--ea-surface-muted)] text-[var(--ea-fg-muted)] hover:text-[var(--ea-fg)]'
                        }`}
                      >
                        {DEMO_CATEGORY_LABELS[cat]}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
              {groupedSummary.length === 0 ? (
                <p className="px-2 py-4 text-center text-[11px] text-[var(--ea-fg-muted)]">
                  Aucun résultat.
                </p>
              ) : (
                groupedSummary.map((group) => {
                  const isGroupOpen =
                    openGroups[group.groupId] ??
                    group.items.some((i) => i.id === activeItem.id);
                  const renderItemBadge = (item: DemoTourItem, compIdx?: number) => {
                    if (item.hierarchyLevel === 'page') return 'Page';
                    if (item.hierarchyLevel === 'component') {
                      return typeof compIdx === 'number' ? `C${compIdx + 1}` : 'Comp.';
                    }
                    if (item.kind === 'mission_step' && item.missionTables) {
                      return `${item.missionTables.length}T`;
                    }
                    if (item.kind === 'button') return 'Btn';
                    if (item.kind === 'workflow') return 'WF';
                    if (item.kind === 'special') return 'Spé';
                    return 'Él.';
                  };
                  return (
                    <div key={group.groupId}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenGroups((prev) => ({
                            ...prev,
                            [group.groupId]: !isGroupOpen,
                          }))
                        }
                        className="flex w-full items-center justify-between gap-1 rounded-md px-2 py-1.5 text-left text-[11px] font-semibold text-[var(--ea-fg)] hover:bg-[var(--ea-surface-muted)] transition-colors cursor-pointer"
                      >
                        <span className="truncate">{group.groupTitle}</span>
                        <ChevronDown
                          className={`h-3 w-3 shrink-0 text-[var(--ea-fg-muted)] transition-transform ${
                            isGroupOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isGroupOpen && (
                        <div className="mt-0.5 space-y-1 border-l border-[var(--ea-border)] ml-2 pl-1.5 pb-1.5">
                          {/* 1. Vue Page */}
                          {group.pageItems.map((pageItem) => {
                            const isSelected = pageItem.id === activeItem.id;
                            return (
                              <button
                                key={pageItem.id}
                                type="button"
                                onClick={() => selectItem(pageItem.id)}
                                className={`flex w-full items-center justify-between gap-1.5 rounded-md px-2 py-1 text-left text-[11px] transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[var(--ea-active-bg)] font-semibold text-[var(--ea-fg)]'
                                    : 'font-medium text-[var(--ea-fg)] hover:bg-[var(--ea-surface-muted)]'
                                }`}
                              >
                                <span className="truncate">{pageItem.title}</span>
                                <span className="shrink-0 rounded bg-[var(--ea-surface-muted)] px-1 py-0.5 font-mono text-[9px] text-[var(--ea-prose-accent)]">
                                  {renderItemBadge(pageItem)}
                                </span>
                              </button>
                            );
                          })}

                          {/* 2. Composants principaux de la page -> 3. Éléments dans l'ordre */}
                          {group.componentBlocks.map((block, compIdx) => {
                            const isCompSelected =
                              block.component?.id === activeItem.id;
                            return (
                              <div key={block.key} className="space-y-0.5 pt-0.5">
                                {block.component ? (
                                  <button
                                    type="button"
                                    onClick={() => selectItem(block.component!.id)}
                                    className={`flex w-full items-center justify-between gap-1.5 rounded-md px-2 py-1 text-left text-[11px] transition-colors cursor-pointer ${
                                      isCompSelected
                                        ? 'bg-[var(--ea-active-bg)] font-semibold text-[var(--ea-fg)]'
                                        : 'font-medium text-[var(--ea-fg)]/90 hover:bg-[var(--ea-surface-muted)]'
                                    }`}
                                  >
                                    <span className="truncate">
                                      {block.component.title}
                                    </span>
                                    <span className="shrink-0 font-mono text-[9.5px] font-semibold text-[var(--ea-prose-accent)]">
                                      {renderItemBadge(block.component, compIdx)}
                                    </span>
                                  </button>
                                ) : (
                                  <div className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--ea-fg-muted)] truncate">
                                    {block.componentTitle}
                                  </div>
                                )}

                                {block.elements.length > 0 && (
                                  <div className="ml-2 space-y-0.5 border-l border-[var(--ea-border)] pl-1.5">
                                    {block.elements.map((elem, elemIdx) => {
                                      const isSelected = elem.id === activeItem.id;
                                      return (
                                        <button
                                          key={elem.id}
                                          type="button"
                                          onClick={() => selectItem(elem.id)}
                                          className={`flex w-full items-center justify-between gap-1 rounded-md px-1.5 py-1 text-left text-[10.5px] transition-colors cursor-pointer ${
                                            isSelected
                                              ? 'bg-[var(--ea-active-bg)] font-semibold text-[var(--ea-fg)]'
                                              : 'text-[var(--ea-fg-muted)] hover:bg-[var(--ea-surface-muted)] hover:text-[var(--ea-fg)]'
                                          }`}
                                        >
                                          <span className="truncate">
                                            <span className="mr-1 font-mono text-[9.5px] opacity-65">
                                              {elemIdx + 1}.
                                            </span>
                                            {elem.title}
                                          </span>
                                          <span className="shrink-0 font-mono text-[9px] opacity-75">
                                            {renderItemBadge(elem)}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          {/* Colonne droite : Rubriques accordéon & navigation par flèches */}
          <div className="flex min-w-0 flex-1 flex-col bg-[var(--ea-surface)]">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--ea-border)] bg-[var(--ea-surface-muted)] px-3 py-1.5 text-[11px] text-[var(--ea-fg-muted)] shrink-0">
              <span className="truncate">
                {isPageTarget
                  ? 'Page complète (sans flou arrière)'
                  : spotlightRect
                    ? 'Élément mis en lumière à l’écran · Étirez les bords pour redimensionner'
                    : 'Composant de la section active'}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {activeItem.pageId !== activePageId && (
                  <button
                    type="button"
                    onClick={() => onNavigatePage(activeItem.pageId)}
                    className="font-medium text-[var(--ea-prose-accent)] underline underline-offset-2 whitespace-nowrap cursor-pointer"
                  >
                    Voir page
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAllAccordions(!openAccordions.fonctionnement)}
                  className="rounded border border-[var(--ea-border)] bg-[var(--ea-surface)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--ea-fg)] hover:bg-[var(--ea-active-bg)] whitespace-nowrap cursor-pointer"
                >
                  {openAccordions.fonctionnement ? 'Réduire' : 'Tout ouvrir'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              <AccordionBlock
                title="1. Nom & Identification"
                isOpen={Boolean(openAccordions.nom)}
                onToggle={() => toggleAccordion('nom')}
              >
                <p className="text-xs font-medium leading-relaxed text-[var(--ea-fg)]">
                  {activeItem.nom}
                </p>
                <p className="mt-1 text-[11px] text-[var(--ea-fg-muted)]">
                  Type : {activeItem.kindLabel} · Catégorie :{' '}
                  {DEMO_CATEGORY_LABELS[activeItem.category]}
                </p>
              </AccordionBlock>

              <AccordionBlock
                title="2. Description"
                isOpen={Boolean(openAccordions.description)}
                onToggle={() => toggleAccordion('description')}
              >
                <p className="text-xs leading-relaxed text-[var(--ea-fg)]">
                  {activeItem.description}
                </p>
              </AccordionBlock>

              <AccordionBlock
                title="3. Pourquoi ce composant ?"
                isOpen={Boolean(openAccordions.pourquoi)}
                onToggle={() => toggleAccordion('pourquoi')}
              >
                <p className="text-xs leading-relaxed text-[var(--ea-fg)]">
                  {activeItem.pourquoi}
                </p>
              </AccordionBlock>

              <AccordionBlock
                title="4. Fonctionnement"
                isOpen={Boolean(openAccordions.fonctionnement)}
                onToggle={() => toggleAccordion('fonctionnement')}
              >
                <p className="text-xs leading-relaxed text-[var(--ea-fg)]">
                  {activeItem.fonctionnement}
                </p>
              </AccordionBlock>

              <AccordionBlock
                title={`5. Composants en corrélation (${activeItem.correlations.length})`}
                isOpen={Boolean(openAccordions.correlations)}
                onToggle={() => toggleAccordion('correlations')}
              >
                <div className="flex flex-wrap gap-1.5">
                  {activeItem.correlations.map((corr) => (
                    <button
                      key={corr.id}
                      type="button"
                      onClick={() => {
                        setCategoryFilter('all');
                        setSearchQuery('');
                        selectItem(corr.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--ea-border-strong)] bg-[var(--ea-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--ea-prose-accent)] transition-colors hover:bg-[var(--ea-active-bg)] cursor-pointer"
                    >
                      <span>{corr.label}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              </AccordionBlock>

              {activeItem.extraSections?.map((sec) => {
                const key = `extra-${sec.id}`;
                return (
                  <AccordionBlock
                    key={sec.id}
                    title={sec.title}
                    isOpen={Boolean(openAccordions[key])}
                    onToggle={() => toggleAccordion(key)}
                  >
                    <p className="text-xs leading-relaxed text-[var(--ea-fg)]">
                      {sec.content}
                    </p>
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="mt-2 space-y-1 border-t border-[var(--ea-border)] pt-2 text-[11px] leading-relaxed text-[var(--ea-fg-muted)]">
                        {sec.bullets.map((b, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono text-[var(--ea-prose-accent)]">
                              ·
                            </span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </AccordionBlock>
                );
              })}

              {activeItem.missionTables && activeItem.missionTables.length > 0 && (
                <AccordionBlock
                  title={`Bloc de ${activeItem.missionTables.length} tables liées · ${activeItem.softwareName}`}
                  isOpen={Boolean(openAccordions.tables)}
                  onToggle={() => toggleAccordion('tables')}
                >
                  <div className="space-y-2">
                    {activeItem.missionTables.map((tbl) => (
                      <div
                        key={tbl.tableNumber}
                        className="rounded-lg border border-[var(--ea-border)] bg-[var(--ea-bg)] p-2.5"
                      >
                        <div className="text-xs font-semibold text-[var(--ea-fg)]">
                          {tbl.name}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ea-fg-muted)]">
                          {tbl.purpose}
                        </p>
                        <div className="mt-1.5 text-[10.5px] font-mono text-[var(--ea-prose-accent)]">
                          Colonnes : {tbl.columns.join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionBlock>
              )}
            </div>

            {/* Pied de navigation (flèches liées au sommaire : DEMO B + Fermer : DEMO A) */}
            <div className="flex items-center justify-between gap-2 border-t border-[var(--ea-border)] bg-[var(--ea-surface-muted)] px-3 py-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!hasPrevious}
                  onClick={() =>
                    hasPrevious && selectItem(filteredItems[activeIndex - 1].id)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--ea-border-strong)] bg-[var(--ea-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ea-fg)] transition-colors hover:bg-[var(--ea-active-bg)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Précédent</span>
                </button>

                <span className="px-1.5 font-mono text-[11px] text-[var(--ea-fg-muted)] tabular-nums whitespace-nowrap shrink-0">
                  {filteredItems.length > 0
                    ? `${activeIndex + 1} / ${filteredItems.length}`
                    : '0 / 0'}
                </span>

                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() =>
                    hasNext && selectItem(filteredItems[activeIndex + 1].id)
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#7B1E3A] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#64162e] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Suivant</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[var(--ea-border-strong)] bg-[var(--ea-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ea-fg)] transition-colors hover:bg-[var(--ea-active-bg)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

interface AccordionBlockProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function AccordionBlock({
  title,
  isOpen,
  onToggle,
  children,
}: AccordionBlockProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--ea-border)] bg-[var(--ea-surface)]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-[var(--ea-fg)] transition-colors hover:bg-[var(--ea-surface-muted)] cursor-pointer"
      >
        <span className="truncate">{title}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[var(--ea-fg-muted)] transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      {isOpen && (
        <div className="border-t border-[var(--ea-border)] px-3 py-2">
          {children}
        </div>
      )}
    </div>
  );
}
