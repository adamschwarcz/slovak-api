import { describe, expect, it, vi } from "vitest";
import {
  SlovakAPI,
  SlovakNotFoundError,
  SlovakValidationError,
  SlovakRequestError,
} from "../src/index.js";

describe("SlovakAPI().entities.search", () => {
  it("validates at least one filter", async () => {
    const api = SlovakAPI({ fetch: vi.fn() });
    await expect(api.entities.search({})).rejects.toThrow(SlovakValidationError);
  });

  it("calls RPO search with query string", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [],
          license: "CC BY 4.0",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    const api = SlovakAPI({ fetch: fetchMock });
    await api.entities.search({ identifier: "31333565" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain("search");
    expect(url).toContain("identifier=31333565");
  });

  it("sets meta.mayBeTruncated when 500 results", async () => {
    const results = Array.from({ length: 500 }, (_, i) => ({ id: i }));
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          results,
          license: "x",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    const api = SlovakAPI({ fetch: fetchMock });
    const out = await api.entities.search({ identifier: "1" });
    expect(out.meta.mayBeTruncated).toBe(true);
  });
});

describe("SlovakAPI().entities.detail", () => {
  it("serializes history and units as literal true", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const api = SlovakAPI({ fetch: fetchMock });
    await api.entities.detail(42n, { history: true, units: true });
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain("showHistoricalData=true");
    expect(url).toContain("showOrganizationUnits=true");
    expect(url).toContain("entity/42");
  });

  it("throws SlovakNotFoundError on 404", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("", { status: 404 }));
    const api = SlovakAPI({ fetch: fetchMock });
    await expect(api.entities.detail(1)).rejects.toThrow(SlovakNotFoundError);
  });

  it("throws SlovakRequestError on 500", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("err", { status: 500 }));
    const api = SlovakAPI({ fetch: fetchMock });
    await expect(api.entities.detail(1)).rejects.toThrow(SlovakRequestError);
  });
});

describe("retry", () => {
  it("retries on 429 then succeeds", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 429 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ results: [], license: "x" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    const api = SlovakAPI({ fetch: fetchMock, retry: { maxRetries: 2 } });
    await api.entities.search({ identifier: "1" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("hooks", () => {
  it("invokes onRequest and onResponse", async () => {
    const onRequest = vi.fn();
    const onResponse = vi.fn();
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ results: [], license: "x" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const api = SlovakAPI({ fetch: fetchMock, onRequest, onResponse });
    await api.entities.search({ identifier: "1" });
    expect(onRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: "GET", url: expect.stringContaining("search") }),
    );
    expect(onResponse).toHaveBeenCalledWith(
      expect.objectContaining({ status: 200, ok: true }),
    );
  });
});

describe("helpers", () => {
  it("exports current and ico", async () => {
    const { current, ico, active } = await import("../src/helpers.js");
    const list = [{ value: "x", validTo: "2020-01-01" }, { value: "y" }];
    expect(current(list)?.value).toBe("y");
    expect(ico({ identifiers: list })).toBe("y");
    expect(active({ termination: null })).toBe(true);
    expect(active({ termination: "2020-01-01" })).toBe(false);
  });
});
