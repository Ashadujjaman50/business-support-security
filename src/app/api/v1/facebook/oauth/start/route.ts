import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { getPublicOrigin, isFacebookMessengerEnabled } from "@/lib/facebook";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session || !isAdminOrSuper(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!isFacebookMessengerEnabled()) {
    return new NextResponse("Facebook Messenger is disabled in .env.", {
      status: 400,
    });
  }

  const appId = process.env.FACEBOOK_APP_ID?.trim();
  if (!appId) {
    return new NextResponse(
      `<html><body style="font-family:sans-serif;padding:24px;">
        <h3>Facebook App ID not configured</h3>
        <p>Please set <code>FACEBOOK_APP_ID</code> and <code>FACEBOOK_APP_SECRET</code> in your <code>.env</code> file, or use the <b>Direct Page Token</b> option in Settings.</p>
        <button onclick="window.close()" style="padding:8px 16px;cursor:pointer;">Close</button>
      </body></html>`,
      { headers: { "Content-Type": "text/html" } }
    );
  }

  const origin = getPublicOrigin(req);
  const redirectUri = `${origin}/api/v1/facebook/oauth/callback`;
  const scope =
    "pages_show_list,pages_messaging,pages_manage_metadata,pages_read_engagement";
  const oauthUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${encodeURIComponent(
    appId
  )}&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&scope=${encodeURIComponent(
    scope
  )}&response_type=code&auth_type=rerequest`;

  return NextResponse.redirect(oauthUrl);
}
