import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { getPublicOrigin } from "@/lib/facebook";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session || !isAdminOrSuper(session.role)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const code = req.nextUrl.searchParams.get("code");
  const errorMsg = req.nextUrl.searchParams.get("error_description");

  if (errorMsg || !code) {
    return new NextResponse(
      `<script>
        if (window.opener) {
          window.opener.postMessage({ type: "fb-oauth-error", error: ${JSON.stringify(
            errorMsg || "Facebook authorization cancelled."
          )} }, window.location.origin);
        }
        window.close();
      </script>`,
      { headers: { "Content-Type": "text/html" } }
    );
  }

  const appId = process.env.FACEBOOK_APP_ID?.trim() || "";
  const appSecret = process.env.FACEBOOK_APP_SECRET?.trim() || "";
  const redirectUri = `${getPublicOrigin(req)}/api/v1/facebook/oauth/callback`;

  try {
    const tokenRes = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${encodeURIComponent(
        appId
      )}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&client_secret=${encodeURIComponent(
        appSecret
      )}&code=${encodeURIComponent(code)}`
    );
    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: { message?: string };
    };

    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(
        tokenData.error?.message || "Failed to exchange Facebook OAuth code."
      );
    }

    const pagesRes = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,category,access_token&limit=100&access_token=${encodeURIComponent(
        tokenData.access_token
      )}`
    );
    const pagesData = (await pagesRes.json()) as {
      data?: {
        id: string;
        name: string;
        category?: string;
        access_token: string;
      }[];
      error?: { message?: string };
    };

    if (!pagesRes.ok) {
      throw new Error(
        pagesData.error?.message || "Failed to fetch Facebook pages."
      );
    }

    const pages = pagesData.data || [];

    // Fallback for Facebook Login for Business granular_scopes when /me/accounts returns empty
    if (pages.length === 0) {
      const appAccessToken = `${appId}|${appSecret}`;
      const debugRes = await fetch(
        `https://graph.facebook.com/v21.0/debug_token?input_token=${encodeURIComponent(
          tokenData.access_token
        )}&access_token=${encodeURIComponent(appAccessToken)}`
      );
      const debugData = (await debugRes.json()) as {
        data?: {
          granular_scopes?: { scope?: string; target_ids?: string[] }[];
        };
      };

      const targetIds = Array.from(
        new Set(
          (debugData.data?.granular_scopes || []).flatMap(
            (g) => g.target_ids || []
          )
        )
      );

      console.log("FB OAuth fallback:", {
        pagesData,
        granularScopes: debugData.data?.granular_scopes,
        targetIds,
      });

      for (const pid of targetIds) {
        let pRes = await fetch(
          `https://graph.facebook.com/v21.0/${encodeURIComponent(
            pid
          )}?fields=id,name,category,access_token&access_token=${encodeURIComponent(
            tokenData.access_token
          )}`
        );
        if (!pRes.ok) {
          pRes = await fetch(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(
              pid
            )}?fields=id,name,category&access_token=${encodeURIComponent(
              tokenData.access_token
            )}`
          );
        }
        if (pRes.ok) {
          const p = (await pRes.json()) as {
            id?: string;
            name?: string;
            category?: string;
            access_token?: string;
          };
          if (p.id && p.name) {
            pages.push({
              id: p.id,
              name: p.name,
              category: p.category,
              access_token: p.access_token || tokenData.access_token,
            });
          }
        } else {
          console.log("FB Page metadata fallback for", pid, await pRes.text());
          pages.push({
            id: pid,
            name: `Facebook Page (${pid})`,
            category: "Messenger Page",
            access_token: tokenData.access_token,
          });
        }
      }
    }

    return new NextResponse(
      `<script>
        if (window.opener) {
          window.opener.postMessage({ type: "fb-pages-list", pages: ${JSON.stringify(
            pages
          )} }, window.location.origin);
        }
        window.close();
      </script>`,
      { headers: { "Content-Type": "text/html" } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Facebook OAuth failed";
    return new NextResponse(
      `<script>
        if (window.opener) {
          window.opener.postMessage({ type: "fb-oauth-error", error: ${JSON.stringify(
            msg
          )} }, window.location.origin);
        }
        window.close();
      </script>`,
      { headers: { "Content-Type": "text/html" } }
    );
  }
}
