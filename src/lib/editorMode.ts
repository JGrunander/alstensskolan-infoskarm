// Avgör om appen körs inne i Lovables redigeringsläge.
// Lovable bäddar in preview i en iframe på *.lovable.app / *.lovableproject.com.
// Om vi körs i en iframe på en av dessa domäner → redigeringsläge.
// Riktiga TV-skärmar (Raspberry Pi etc.) körs alltid i top-fönstret.

export const isEditorMode = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const host = window.location.hostname;
    const isLovablePreviewHost = host.startsWith("id-preview--") || host.includes("lovableproject");
    if (isLovablePreviewHost) return true;

    const inIframe = window.self !== window.top;
    if (!inIframe) return false;

    return (
      host.endsWith(".lovable.app") ||
      host.endsWith(".lovableproject.com") ||
      host.endsWith(".lovable.dev")
    );
  } catch {
    // Cross-origin access kastar SecurityError → vi är i en iframe vi inte äger,
    // vilket också indikerar redigerings-/preview-läge.
    return true;
  }
};
