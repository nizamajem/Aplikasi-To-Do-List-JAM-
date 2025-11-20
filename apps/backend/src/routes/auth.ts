import { badRequest, jsonResponse, methodNotAllowed, noContent, serverError } from "../utils/http";
import { signJwt } from "../utils/auth";
import { createUser, findUserByEmail, verifyUser } from "../services/users";

type AuthBody = { email?: string; password?: string; name?: string };

export async function authRouter(req: Request, url: URL): Promise<Response> {
  const method = req.method.toUpperCase();

  if (method === "OPTIONS") {
    return noContent();
  }

  try {
    if (method === "POST" && url.pathname === "/auth/signup") {
      const body = (await req.json()) as AuthBody;
      const email = body.email?.trim().toLowerCase();
      const password = body.password?.trim();
      const name = body.name?.trim();

      if (!email || !password) return badRequest("Email and password are required");
      if (password.length < 6) return badRequest("Password must be at least 6 characters");

      const existing = await findUserByEmail(email);
      if (existing) return badRequest("Email already registered");

      const user = await createUser(email, password, name);
      const token = await signJwt({ sub: user.id, email: user.email });
      return jsonResponse(201, {
        success: true,
        data: { token, user: { id: user.id, email: user.email, name: user.name } },
        message: "User registered",
      });
    }

    if (method === "POST" && url.pathname === "/auth/login") {
      const body = (await req.json()) as AuthBody;
      const email = body.email?.trim().toLowerCase();
      const password = body.password?.trim();
      if (!email || !password) return badRequest("Email and password are required");

      const user = await verifyUser(email, password);
      if (!user) return badRequest("Invalid email or password");

      const token = await signJwt({ sub: user.id, email: user.email });
      return jsonResponse(200, {
        success: true,
        data: { token, user: { id: user.id, email: user.email, name: user.name } },
        message: "Logged in",
      });
    }

    return methodNotAllowed();
  } catch (error) {
    console.error("Auth route error:", error);
    return serverError();
  }
}
