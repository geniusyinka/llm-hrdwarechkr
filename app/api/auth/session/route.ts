import { createOrResumeSession } from "@/lib/server/auth";
import { badRequest, ok } from "@/lib/server/http";

export const runtime = "nodejs";

interface AuthBody {
  email?: string;
  name?: string;
}

export async function POST(request: Request) {
  let body: AuthBody;
  try {
    body = (await request.json()) as AuthBody;
  } catch {
    return badRequest("Invalid JSON body.");
  }

  if (!body.email || !body.email.includes("@")) {
    return badRequest("A valid email is required.");
  }

  try {
    const session = await createOrResumeSession({
      email: body.email,
      name: body.name,
    });

    return ok({
      token: session.token,
      session: {
        id: session.session.id,
        expiresAt: session.session.expiresAt,
      },
      user: session.user,
      organization: {
        id: session.organization.id,
        name: session.organization.name,
        plan: session.organization.plan,
      },
      role: session.role,
    });
  } catch (error) {
    return badRequest((error as Error).message);
  }
}
