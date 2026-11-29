"use client";

import { useState, type CSSProperties } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { X } from "lucide-react";

type OrderSkin = { id: string; name: string; heroName: string; imageUrl: string | null };

// No iOS picture menu, magnifier or text selection on a long press.
const NO_CALLOUT: CSSProperties = { WebkitTouchCallout: "none", WebkitUserSelect: "none", userSelect: "none" };

// The chosen skins as pictures, in banner order. Long-press (touch) or press and
// move (mouse) a picture, then drag it to its new place.
export function SkinOrderGrid({
  skins,
  onReorder,
  onRemove,
}: {
  skins: OrderSkin[];
  onReorder: (ids: string[]) => void;
  onRemove: (id: string) => void;
}) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // A long press picks a picture up; a quick swipe still scrolls the page.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIndex = skins.findIndex((s) => s.id === activeId);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(event) => setActiveId(String(event.active.id))}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={({ active, over }) => {
        setActiveId(null);
        if (!over || active.id === over.id) return;
        const ids = skins.map((s) => s.id);
        onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
      }}
    >
      <SortableContext items={skins.map((s) => s.id)} strategy={rectSortingStrategy}>
        <ol className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
          {skins.map((skin, index) => (
            <SortableTile key={skin.id} skin={skin} index={index} onRemove={onRemove} />
          ))}
        </ol>
      </SortableContext>
      <DragOverlay>{activeIndex >= 0 ? <Tile skin={skins[activeIndex]} index={activeIndex} lifted /> : null}</DragOverlay>
    </DndContext>
  );
}

function SortableTile({ skin, index, onRemove }: { skin: OrderSkin; index: number; onRemove: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: skin.id });
  return (
    <li
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`${index + 1}. ${skin.name} (${skin.heroName})`}
      onContextMenu={(event) => event.preventDefault()}
      className={`relative cursor-grab touch-manipulation rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-gold ${isDragging ? "opacity-30" : ""}`}
      style={{ ...NO_CALLOUT, transform: CSS.Transform.toString(transform), transition }}
    >
      <Tile skin={skin} index={index} />
      <button
        type="button"
        aria-label={`เอา ${skin.name} ออก`}
        onPointerDown={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
        onClick={() => onRemove(skin.id)}
        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-bg/85 text-xs text-rose-300 shadow hover:bg-rose-500/20"
      >
        <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
      </button>
    </li>
  );
}

function Tile({ skin, index, lifted = false }: { skin: OrderSkin; index: number; lifted?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg border bg-bg-soft ${lifted ? "scale-105 cursor-grabbing border-gold shadow-2xl" : "border-border"}`}
      style={NO_CALLOUT}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={skin.imageUrl ?? `/api/placeholder?text=${encodeURIComponent(skin.name)}&w=200&h=260`}
        alt=""
        draggable={false}
        className="pointer-events-none aspect-[3/4] w-full object-cover"
        style={NO_CALLOUT}
      />
      <span className="absolute left-1 top-1 rounded bg-bg/85 px-1.5 text-xs font-semibold text-ink">{index + 1}</span>
      <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/85 px-1 pb-0.5 pt-4 text-center text-[10px] text-white">
        {skin.name}
      </span>
    </div>
  );
}
