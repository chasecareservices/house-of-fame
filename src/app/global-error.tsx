"use client";

// Last-resort page if the whole site fails to render. It can't use the site's
// styles, so it is styled inline.
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#fffaf3", color: "#1a1414" }}>
        <title>Something went wrong</title>
        <div style={{ maxWidth: 480, margin: "0 auto", padding: "96px 16px", textAlign: "center" }}>
          <h1 style={{ fontSize: 32 }}>Something went wrong</h1>
          <p style={{ color: "#6b5f5f", fontSize: 18 }}>Sorry, the site didn&apos;t load properly. Please try again.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 24, padding: "12px 24px", borderRadius: 999, border: 0, background: "#c2185b", color: "#fff", fontWeight: 600, fontSize: 16, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
