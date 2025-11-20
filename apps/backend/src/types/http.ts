export type ApiResponse<T = unknown> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type HeadersMap = Record<string, string>;
