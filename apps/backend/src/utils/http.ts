import type { ApiResponse, HeadersMap } from "../types/http";

export const corsHeaders: HeadersMap = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
};

const withCors = (headers?: HeadersMap) => ({
  ...corsHeaders,
  ...(headers ?? {}),
});

export const jsonResponse = <T>(
  status: number,
  payload: ApiResponse<T>,
  headers?: HeadersMap
) => new Response(JSON.stringify(payload), { status, headers: withCors(headers) });

export const noContent = (headers?: HeadersMap) =>
  new Response(null, { status: 204, headers: withCors(headers) });

export const badRequest = (message = "Bad request", headers?: HeadersMap) =>
  jsonResponse(400, { success: false, message }, headers);

export const notFound = (message = "Not found", headers?: HeadersMap) =>
  jsonResponse(404, { success: false, message }, headers);

export const methodNotAllowed = (headers?: HeadersMap) =>
  jsonResponse(405, { success: false, message: "Method not allowed" }, headers);

export const serverError = (headers?: HeadersMap) =>
  jsonResponse(500, { success: false, message: "Internal server error" }, headers);

export const unauthorized = (headers?: HeadersMap) =>
  jsonResponse(401, { success: false, message: "Unauthorized" }, headers);
