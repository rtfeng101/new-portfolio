import { useEffect, useState } from "react";

// Minecraft-style selection: white boxes over each selected line inside a
// difference-blend layer invert everything under them (text, textures, panorama).
export default function SelectionInvert() {
  const [rects, setRects] = useState([]);

  useEffect(() => {
    const update = () => {
      const sel = document.getSelection();
      if (!sel.rangeCount || sel.isCollapsed) return setRects([]);
      const range = sel.getRangeAt(0);
      const root = range.commonAncestorContainer;
      // Text nodes only: element boxes would invert whole blocks, not just the selected lines.
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const sub = document.createRange();
      const next = [];
      for (let node = root.nodeType === Node.TEXT_NODE ? root : walker.nextNode(); node; node = walker.nextNode()) {
        if (!range.intersectsNode(node)) continue;
        sub.selectNodeContents(node);
        if (node === range.startContainer) sub.setStart(node, range.startOffset);
        if (node === range.endContainer) sub.setEnd(node, range.endOffset);
        for (const r of sub.getClientRects()) if (r.width && r.height) next.push(r);
      }
      setRects(next);
    };

    document.addEventListener("selectionchange", update);
    window.addEventListener("scroll", update, true); // capture: inner scroll lists move text too
    window.addEventListener("resize", update);
    return () => {
      document.removeEventListener("selectionchange", update);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!rects.length) return null;
  return (
    <div className="selection-invert" aria-hidden="true">
      {rects.map((r, i) => (
        <div key={i} style={{ left: r.left, top: r.top, width: r.width, height: r.height }} />
      ))}
    </div>
  );
}
