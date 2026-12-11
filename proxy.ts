import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("sb-access-token")?.value;

  // Jangan membuat client Supabase atau memanggil Auth API jika request
  // tidak membawa token sama sekali. Ini menghindari biaya jaringan dan
  // rate limit Supabase untuk request yang sudah pasti akan ditolak.
  if (token) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: false, // Server-side middleware, jangan persist
        },
      });

      // Pemeriksaan optimistis. AuthGuard memvalidasi user penuh di sisi client.
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser(token);

      if (!error && user) {
        const res = NextResponse.next();
        res.headers.set("X-Robots-Tag", "noindex, nofollow");
        return res;
      }
    }
  }

  // No valid session, redirect to login
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set(
    "redirectTo",
    `${request.nextUrl.pathname}${request.nextUrl.search}`
  );
  const redirect = NextResponse.redirect(loginUrl);
  redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
  return redirect;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/history/:path*",
    "/profile/:path*",
  ],
};
