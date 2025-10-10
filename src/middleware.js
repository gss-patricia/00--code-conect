import { NextResponse } from "next/server";

export async function middleware(req) {
  // Por enquanto, vamos desabilitar o middleware e usar apenas o client-side
  // Isso vai permitir que o login funcione sem loops
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
