"use server";

import { NextRequest, NextResponse } from "next/server";

type SupportedProvider = "kie" | "fal";

interface ProxyRequestBody {
  provider: SupportedProvider;
  url: string;
  method?: string;
  payload?: unknown;
  headers?: Record<string, string>;
}

interface ProviderConfig {
  hosts: string[];
  apiKeyEnv: string;
  buildAuthHeader: (apiKey: string) => string;
}

const PROVIDER_CONFIG: Record<SupportedProvider, ProviderConfig> = {
  kie: {
    hosts: ["kie.ai", "api.kie.ai"],
    apiKeyEnv: "KIE_API_KEY",
    buildAuthHeader: (apiKey) => `Bearer ${apiKey}`,
  },
  fal: {
    hosts: ["fal.ai", "fal.run", "api.fal.ai", "fal.run.runwayml.cloud"],
    apiKeyEnv: "FAL_API_KEY",
    buildAuthHeader: (apiKey) => `Key ${apiKey}`,
  },
};

const JSON_HEADERS = new Set([
  "application/json",
  "application/ld+json",
  "application/problem+json",
]);

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ProxyRequestBody;
    if (!body?.provider || !body?.url) {
      return NextResponse.json(
        {
          error: "Invalid request payload",
          message: "provider and url are required",
        },
        { status: 400 }
      );
    }

    const config = PROVIDER_CONFIG[body.provider];
    if (!config) {
      return NextResponse.json(
        { error: `Unsupported provider: ${body.provider}` },
        { status: 400 }
      );
    }

    const targetUrl = new URL(body.url);
    if (!config.hosts.includes(targetUrl.hostname)) {
      return NextResponse.json(
        {
          error: "Host not allowed",
          message: `Allowed hosts for ${body.provider}: ${config.hosts.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const apiKey = process.env[config.apiKeyEnv];
    if (!apiKey) {
      return NextResponse.json(
        {
          error: "Missing API key",
          message: `Environment variable ${config.apiKeyEnv} is not set`,
        },
        { status: 500 }
      );
    }

    const method = (body.method || "POST").toUpperCase();
    const headers = new Headers({
      "Content-Type": "application/json",
      Authorization: config.buildAuthHeader(apiKey),
    });

    if (body.headers) {
      for (const [key, value] of Object.entries(body.headers)) {
        if (value) {
          headers.set(key, value);
        }
      }
    }

    const fetchInit: RequestInit = {
      method,
      headers,
    };

    if (method !== "GET" && method !== "HEAD" && body.payload !== undefined) {
      fetchInit.body =
        typeof body.payload === "string"
          ? body.payload
          : JSON.stringify(body.payload);
    }

    const response = await fetch(targetUrl.toString(), fetchInit);
    const contentType = response.headers.get("content-type") || "";

    let responseBody: unknown;
    if ([...JSON_HEADERS].some((type) => contentType.includes(type))) {
      responseBody = await response.json().catch(() => null);
    } else {
      responseBody = await response.text();
    }

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      if (["content-type", "x-request-id", "location"].includes(key)) {
        responseHeaders[key] = value;
      }
    });

    return NextResponse.json({
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      data: responseBody,
    });
  } catch (error) {
    console.error("Test proxy error:", error);
    return NextResponse.json(
      {
        error: "Proxy request failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
