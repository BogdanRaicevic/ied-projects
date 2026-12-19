import CheckBoxIcon from "@mui/icons-material/CheckBox";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import IndeterminateCheckBoxIcon from "@mui/icons-material/IndeterminateCheckBox";
import {
  Autocomplete,
  Box,
  Chip,
  type SxProps,
  TextField,
  type Theme,
  Tooltip,
} from "@mui/material";
import { useForkRef } from "@mui/material/utils";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  createContext,
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  buildTree,
  chipNodes,
  type HierarchyItem,
  type NodeState,
  removeIds,
  searchRows,
  selectionOf,
  subtree,
  type TreeNode,
  toggle,
  visibleRows,
} from "./tree";

type Props = {
  id: string;
  items: HierarchyItem[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
  loading?: boolean;
};

/** What renderOption hands the listbox: MUI's option props and the node. */
type Row = [HTMLAttributes<HTMLElement> & { key: string }, TreeNode];

const ROW_HEIGHT = 32;
const ROW_HEIGHT_WITH_PATH = 44;
const TOOLTIP_MAX = 12;
const MAX_DEPTH = 8;

const CHECK_ICON: Record<NodeState, typeof CheckBoxIcon> = {
  checked: CheckBoxIcon,
  partial: IndeterminateCheckBoxIcon,
  none: CheckBoxOutlineBlankIcon,
};

const ellipsis = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

const depthIndent: Record<string, { pl: string }> = Object.fromEntries(
  Array.from({ length: MAX_DEPTH }, (_, d) => [
    `& .MuiAutocomplete-option[data-depth="${d + 1}"]`,
    { pl: `${8 + (d + 1) * 20}px` },
  ]),
);

const listboxSx: SxProps<Theme> = (theme) => ({
  py: 0,
  "& .MuiAutocomplete-option": {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    gap: 0.5,
    py: 0,
    pr: 1.5,
    pl: 1,
    minHeight: 0,
  },
  ...depthIndent,
  "& .tree-chevron": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    flexShrink: 0,
    borderRadius: "50%",
    color: "action.active",
    "& svg": { transition: "transform 150ms ease-out" },
    "&[data-open] svg": { transform: "rotate(90deg)" },
  },
  "& .tree-chevron[data-toggle]:hover": { bgcolor: "action.hover" },
  "& .tree-check": { color: "action.active", mx: 0.5 },
  '& .tree-check[data-state="checked"], & .tree-check[data-state="partial"]': {
    color: "primary.main",
  },
  "& .tree-text": {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minWidth: 0,
  },
  "& .tree-label": { ...theme.typography.body2, ...ellipsis },
  "& .tree-path": {
    ...theme.typography.caption,
    ...ellipsis,
    color: "text.secondary",
  },
  "& .tree-meta": {
    ...theme.typography.caption,
    color: "text.secondary",
    flexShrink: 0,
    fontVariantNumeric: "tabular-nums",
  },
});

type ListboxContext = {
  rowHeight: number;
  renderRow: (row: Row, top: number) => ReactNode;
};
// MUI's listbox slot takes only HTML props; the rest reaches it through context.
const ListboxContext = createContext<ListboxContext | null>(null);

// Only the rows in view exist in the DOM, so 50 or 50,000 mesta cost the same.
const VirtualListbox = forwardRef<HTMLDivElement, HTMLAttributes<HTMLElement>>(
  function VirtualListbox({ children, ...listboxProps }, ref) {
    const context = use(ListboxContext);
    if (!context) throw new Error("VirtualListbox outside HierarchyPicker");
    const { rowHeight, renderRow } = context;
    const rows = children as Row[];
    const scrollRef = useRef<HTMLDivElement>(null);
    const handleRef = useForkRef(ref, scrollRef);
    const virtualizer = useVirtualizer({
      count: rows.length,
      getScrollElement: () => scrollRef.current,
      estimateSize: () => rowHeight,
      overscan: 20,
    });
    useEffect(() => {
      if (rowHeight) virtualizer.measure();
    }, [rowHeight, virtualizer]);

    return (
      <div ref={handleRef} {...listboxProps}>
        <div
          role="presentation"
          // Virtual rows need computed sizes and offsets; sx would mint a class per value.
          style={{ height: virtualizer.getTotalSize(), position: "relative" }}
        >
          {virtualizer.getVirtualItems().map((v) => {
            const row = rows[v.index];
            return row && renderRow(row, v.start);
          })}
        </div>
      </div>
    );
  },
);

const listLabel = (prefix: string, labels: string[]) => {
  const rest = labels.length - TOOLTIP_MAX;
  const shown = labels.slice(0, TOOLTIP_MAX).join(", ");
  return `${prefix}: ${shown}${rest > 0 ? ` i još ${rest}` : ""}`;
};

/**
 * Multi-select over a parent/child list. Picking a node picks everything
 * under it; any of those can then be unpicked. `value` is every picked id.
 */
export default function HierarchyPicker({
  id,
  items,
  value,
  onChange,
  placeholder,
  loading,
}: Props) {
  const tree = useMemo(() => buildTree(items), [items]);
  const selection = useMemo(() => selectionOf(tree, value), [tree, value]);
  const [inputValue, setInputValue] = useState("");
  const [open, setOpen] = useState(false);
  const highlighted = useRef<TreeNode | null>(null);
  // Roots start open, everything else closed; a toggle flips that default.
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());

  const isOpen = useCallback(
    (node: TreeNode) => toggled.has(node.id) !== (node.depth === 0),
    [toggled],
  );
  const flip = (node: TreeNode) =>
    setToggled((prev) => {
      const next = new Set(prev);
      if (!next.delete(node.id)) next.add(node.id);
      return next;
    });

  const searching = inputValue.trim() !== "";
  const options = useMemo(
    () =>
      searching ? searchRows(tree, inputValue) : visibleRows(tree, isOpen),
    [searching, tree, inputValue, isOpen],
  );
  // Stable reference: MUI clears the typed text whenever `value` changes.
  const chips = useMemo(() => chipNodes(tree, value), [tree, value]);
  const pathOf = (node: TreeNode) =>
    node.ancestors.map((a) => tree.byId.get(a)?.label).join(" › ");

  // "53" when all of it is picked or none, "33/53" when part of it.
  const countLabel = (node: TreeNode) => {
    const total = node.descendantCount + 1;
    return selection.state(node) === "partial"
      ? `${selection.count(node)}/${total}`
      : `${total}`;
  };
  const removeChip = (node: TreeNode) =>
    onChange(
      removeIds(
        value,
        subtree(node).map((n) => n.id),
      ),
    );

  const renderRow = ([props, node]: Row, top: number) => {
    const { key, ...optionProps } = props;
    const s = selection.state(node);
    const Check = CHECK_ICON[s];
    const hasChildren = node.children.length > 0;
    return (
      <div
        key={key}
        {...optionProps}
        aria-selected={s === "checked"}
        aria-checked={s === "partial" ? "mixed" : s === "checked"}
        data-depth={searching ? 0 : Math.min(node.depth, MAX_DEPTH)}
        style={{
          height: searching ? ROW_HEIGHT_WITH_PATH : ROW_HEIGHT,
          // `top`, not transform: MUI scrolls the highlighted row by offsetTop.
          top,
        }}
      >
        {!searching &&
          (hasChildren ? (
            <span
              className="tree-chevron"
              data-toggle
              data-open={isOpen(node) || undefined}
              aria-hidden
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                flip(node);
              }}
            >
              <ChevronRightIcon fontSize="small" />
            </span>
          ) : (
            <span className="tree-chevron" />
          ))}
        <Check className="tree-check" data-state={s} fontSize="small" />
        <span className="tree-text">
          <span className="tree-label">{node.label}</span>
          {searching && node.depth > 0 && (
            <span className="tree-path">{pathOf(node)}</span>
          )}
        </span>
        <span className="tree-meta">{hasChildren && countLabel(node)}</span>
      </div>
    );
  };

  return (
    <ListboxContext
      value={{
        rowHeight: searching ? ROW_HEIGHT_WITH_PATH : ROW_HEIGHT,
        renderRow,
      }}
    >
      <Autocomplete
        id={id}
        multiple
        disableCloseOnSelect
        disableListWrap
        handleHomeEndKeys={false}
        options={options}
        value={chips}
        loading={loading}
        loadingText="Učitavanje…"
        noOptionsText="Nema rezultata"
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        inputValue={inputValue}
        onInputChange={(_event, next) => setInputValue(next)}
        filterOptions={(o) => o}
        getOptionLabel={(node) => node.label}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        onHighlightChange={(_event, node) => {
          highlighted.current = node;
        }}
        onChange={(event, _next, reason, details) => {
          if (reason === "clear") return onChange([]);
          const node = details?.option;
          if (!node) return;
          // Backspace/Delete on a chip removes the chip's whole group, like ✕.
          const key = (event as { key?: string }).key;
          if (
            reason === "removeOption" &&
            (key === "Backspace" || key === "Delete")
          ) {
            return removeChip(node);
          }
          onChange(toggle(tree, value, node.id));
        }}
        onKeyDown={(event) => {
          if (!open || searching) return;
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          // While browsing, ←/→ fold the tree; MUI would close the list for chips.
          (event as { defaultMuiPrevented?: boolean }).defaultMuiPrevented =
            true;
          event.preventDefault();
          const node = highlighted.current;
          if (
            node?.children.length &&
            isOpen(node) !== (event.key === "ArrowRight")
          ) {
            flip(node);
          }
        }}
        renderOption={(props, node) => [props, node] as unknown as ReactNode}
        slotProps={{ listbox: { component: VirtualListbox, sx: listboxSx } }}
        renderValue={(nodes, getItemProps) =>
          nodes.map((node, index) => {
            const { key, ...itemProps } = getItemProps({ index });
            const left = subtree(node).filter((n) => !selection.has(n.id));
            const chip = (
              <Chip
                key={key}
                variant="outlined"
                {...itemProps}
                onDelete={() => removeChip(node)}
                label={
                  <>
                    {node.label}
                    {node.descendantCount > 0 && (
                      <Box
                        component="span"
                        sx={{ ml: 0.75, color: "text.secondary" }}
                      >
                        {countLabel(node)}
                      </Box>
                    )}
                  </>
                }
              />
            );
            return left.length > 0 ? (
              <Tooltip
                key={key}
                title={listLabel(
                  "Bez",
                  left.map((n) => n.label),
                )}
              >
                {chip}
              </Tooltip>
            ) : (
              chip
            );
          })
        }
        renderInput={(params) => (
          <TextField {...params} placeholder={placeholder} />
        )}
      />
    </ListboxContext>
  );
}
