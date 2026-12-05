import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth, verifyAuth } from "@/lib/auth/middleware";
import { env } from "@/config/env";
import {
  setPasswordSchema,
  type SetPasswordInput,
} from "@/lib/validators/schemas";
import { errorResponse, successResponse } from "@/lib/utils/api";
import { validateRequest } from "@/lib/utils/request";

export async function PUT(request: NextRequest) {
  try {
    const authError = await requireAuth(request);
    if (authError) return authError;

    const auth = await verifyAuth(request);
    if (!auth) {
      return errorResponse("Unauthorized", 401);
    }

    const validation = await validateRequest<SetPasswordInput>(
      request,
      setPasswordSchema,
    );

    if (!validation.success) {
      return errorResponse("Validation failed", 400, validation.errors);
    }

    const accessToken = request.headers.get("Authorization")?.slice(7);
    const refreshToken =
      request.cookies.get("sb-refresh-token")?.value ||
      validation.data.refreshToken;

    if (!accessToken || !refreshToken) {
      return errorResponse(
        "Your session has expired. Please sign in again.",
        401,
      );
    }

    const supabase = createClient(env.supabase.url, env.supabase.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    const { data: sessionData, error: sessionError } =
      await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

    if (sessionError || !sessionData.session) {
      return errorResponse(
        "Your session has expired. Please sign in again.",
        401,
      );
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: validation.data.newPassword,
    });

    if (updateError) {
      console.error("[SET PASSWORD ERROR]", updateError);
      return errorResponse("Unable to update your password.", 400);
    }

    const session = sessionData.session;
    const response = successResponse(
      {
        tokens: {
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
          expiresAt: session.expires_at,
        },
      },
      "Password updated successfully",
    );

    response.cookies.set("sb-access-token", session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: session.expires_in,
    });
    response.cookies.set("sb-refresh-token", session.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: env.jwt.refreshTokenExpiry,
    });

    console.log(`[AUDIT] User ${auth.userId} updated password`);
    return response;
  } catch (error) {
    console.error("[UPDATE PASSWORD ERROR]", error);
    return errorResponse("Failed to update password", 500);
  }
}
