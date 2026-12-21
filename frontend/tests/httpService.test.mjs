import test from "node:test";
import assert from "node:assert/strict";
import { createHttpService } from "../src/services/httpService.js";

const id = "00000000-0000-4000-8000-000000000001";

const provider = {
  id,
  name_en: "Synthetic Demo Hospital",
  name_bn: "Demo Hospital",
  is_demo: true,
  calling_enabled: false,
  public_phone: null,
};

function response(data, options = {}) {
  return Response.json({
    success: true,
    data,
    meta: {
      data_mode: "demo",
      ...options,
    },
  });
}

const pagination = {
  page: 1,
  limit: 20,
  total: 1,
  total_pages: 1,
};

test("HTTP service preserves query parameters and pagination", async () => {
  const service = createHttpService(async (url, options) => {
    const parsed = new URL(url);

    assert.equal(parsed.pathname, "/api/hospitals");
    assert.equal(parsed.searchParams.get("area"), "Mirpur");
    assert.equal(parsed.searchParams.get("page"), "1");

    assert.equal(options.cache, "no-store");
    assert.equal(options.credentials, "omit");
    assert.equal(options.redirect, "error");

    return response([provider], { pagination });
  });

  const result = await service.getHospitals({
    area: "Mirpur",
    page: 1,
  });

  assert.equal(result.success, true);
  assert.equal(result.meta.pagination.total, 1);
});

test("HTTP service retrieves provider details by UUID", async () => {
  const service = createHttpService(async (url) => {
    assert.ok(url.endsWith(`/hospitals/${id}`));
    return response(provider);
  });

  const result = await service.getHospitalById(id);
  assert.equal(result.data.id, id);
});

test("HTTP service connects ambulance endpoints", async () => {
  const paths = [];

  const service = createHttpService(async (url) => {
    const path = new URL(url).pathname;
    paths.push(path);

    return path.endsWith("/ambulances")
      ? response([provider], { pagination })
      : response(provider);
  });

  assert.equal((await service.getAmbulances()).success, true);
  assert.equal((await service.getAmbulanceById(id)).success, true);

  assert.deepEqual(paths, [
    "/api/ambulances",
    `/api/ambulances/${id}`,
  ]);
});

test("HTTP service accepts empty demo hotline directory", async () => {
  const service = createHttpService(async () => response([]));

  assert.deepEqual((await service.getHotlines()).data, []);
});

test("HTTP service retrieves supported locations", async () => {
  const locations = [{ district: "Dhaka", area: "Mirpur" }];
  const service = createHttpService(async () => response(locations));

  assert.deepEqual((await service.getLocations()).data, locations);
});

test("HTTP service rejects public-mode responses", async () => {
  const service = createHttpService(async () =>
    response([], { data_mode: "public" })
  );

  assert.equal((await service.getHotlines()).success, false);
});

test("HTTP service rejects unsafe callable demo records", async () => {
  const service = createHttpService(async () =>
    response({ ...provider, calling_enabled: true })
  );

  assert.equal((await service.getHospitalById(id)).success, false);
});

test("HTTP service rejects non-empty demo hotlines", async () => {
  const service = createHttpService(async () =>
    response([{ id }])
  );

  assert.equal((await service.getHotlines()).success, false);
});

test("HTTP service handles network failure without mock fallback", async () => {
  const service = createHttpService(async () => {
    throw new Error("Synthetic connection failure");
  });

  const result = await service.getHospitals();

  assert.equal(result.success, false);
  assert.equal(result.error.code, "SERVICE_UNAVAILABLE");
  assert.equal(result.data, undefined);
});

test("HTTP service preserves controlled HTTP errors", async () => {
  for (const [status, code] of [
    [400, "INVALID_REQUEST"],
    [404, "NOT_FOUND"],
    [429, "RATE_LIMITED"],
    [503, "SERVICE_UNAVAILABLE"],
  ]) {
    const service = createHttpService(async () =>
      new Response(null, { status })
    );

    const result = await service.getHospitalById(id);

    assert.equal(result.success, false);
    assert.equal(result.error.code, code);
  }
});

test("HTTP service rejects malformed provider identifiers", async () => {
  let called = false;

  const service = createHttpService(async () => {
    called = true;
    return response(provider);
  });

  const result = await service.getHospitalById("../invalid");

  assert.equal(result.error.code, "INVALID_REQUEST");
  assert.equal(called, false);
});

test("HTTP service rejects malformed success responses", async () => {
  const service = createHttpService(async () =>
    response([provider])
  );

  assert.equal((await service.getHospitals()).success, false);
});
