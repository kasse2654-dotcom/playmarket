import { NextResponse, type NextRequest } from "next/server";

// Pages privées : redirige vers la connexion s'il n'y a pas de session.
// (La session est vérifiée pour de vrai côté serveur dans chaque page.)
export function proxy(request: NextRequest) {
  if (!request.cookies.has("pm_session")) {
    const url = request.nextUrl.clone();
    url.searchParams.set("suite", request.nextUrl.pathname);
    url.pathname = "/connexion";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/mon-compte/:path*", "/vendre/:path*", "/commande/:path*", "/admin/:path*"],
};
