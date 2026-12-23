import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { missingAdminEnv, publicEnv } from "@/lib/env";

/**
 * Keeps the admin's Supabase session fresh and sends signed-out visitors
 * to the login page. Whether the user is actually an admin is checked again
 * on the server (requireAdmin) for every page and action.
 */
export async function proxy(request: NextRequest) {
  // Without these settings the admin can't work: say which are missing instead of crashing.
  const missing = missingAdminEnv();
  if (missing.length) return setupPage(missing);

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    publicEnv.supabaseUrl,
    publicEnv.supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
          for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
        },
      },
    },
  );

  let signedIn = false;
  try {
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims);
  } catch (error) {
    // Supabase unreachable or the key is wrong: treat as signed out so the login page still loads.
    console.error("Admin session check failed:", error);
  }
  const isLogin = request.nextUrl.pathname === "/admin/login";

  if (!signedIn && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

/** Plain page naming the missing Vercel environment variables (names only, never values). */
function setupPage(missing: string[]) {
  const items = missing.map((m) => `<li><code>${m}</code></li>`).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin setup needed</title><meta name="robots" content="noindex"></head>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;line-height:1.6;color:#1d2236">
<h1 style="font-size:1.5rem">The admin isn't connected to the database yet</h1>
<p>These environment variables are missing on the server:</p><ul>${items}</ul>
<p>Add them in Vercel → Project → Settings → Environment Variables (Production), using the values from Supabase → Project Settings → API Keys. Then redeploy: Deployments → latest → Redeploy.</p>
</body></html>`;
  return new NextResponse(html, { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
}

export const config = {
  matcher: ["/admin/:path*"],
};
