import { NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || ""
  const hostname = host.split(":")[0].toLowerCase()

  // Rewrite <subdomain>.planfori.com -> /e/<subdomain> and /gallery -> /g/<subdomain>
  if (
    hostname.endsWith(".planfori.com") &&
    hostname !== "www.planfori.com" &&
    hostname !== "app.planfori.com"
  ) {
    const subdomain = hostname.replace(".planfori.com", "")
    const url = request.nextUrl.clone()
    if (url.pathname === "/gallery" || url.pathname === "/gallery/") {
      url.pathname = `/g/${subdomain}`
    } else {
      url.pathname = `/e/${subdomain}${url.pathname === "/" ? "" : url.pathname}`
    }
    return NextResponse.rewrite(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|icon.svg|.*\\..*).*)"],
}
