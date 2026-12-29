export const API_BASE_URL = "http://127.0.0.1:5000/api";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function failure(code, message) {
  return {
    success: false,
    error: { code, message },
  };
}

function unavailable() {
  return failure(
    "SERVICE_UNAVAILABLE",
    "The service is temporarily unavailable."
  );
}

function safeDemoProvider(record) {
  return (
    record &&
    typeof record === "object" &&
    typeof record.id === "string" &&
    UUID_PATTERN.test(record.id) &&
    typeof record.name_en === "string" &&
    record.is_demo === true &&
    record.calling_enabled === false &&
    record.public_phone === null
  );
}

function validPagination(pagination) {
  return (
    pagination &&
    Number.isInteger(pagination.page) &&
    pagination.page >= 1 &&
    Number.isInteger(pagination.limit) &&
    pagination.limit >= 1 &&
    pagination.limit <= 100 &&
    Number.isInteger(pagination.total) &&
    pagination.total >= 0 &&
    pagination.total_pages ===
      Math.ceil(pagination.total / pagination.limit)
  );
}

function validResponse(body, kind) {
  if (
    !body ||
    body.success !== true ||
    body.meta?.data_mode !== "demo"
  ) {
    return false;
  }

  switch (kind) {
    case "list":
      return (
        Array.isArray(body.data) &&
        body.data.every(safeDemoProvider) &&
        validPagination(body.meta.pagination)
      );

    case "detail":
      return safeDemoProvider(body.data);

    case "hotlines":
      return (
        Array.isArray(body.data) &&
        body.data.length === 0
      );

    case "locations":
      return (
        Array.isArray(body.data) &&
        body.data.every(
          (item) =>
            typeof item?.district === "string" &&
            typeof item?.area === "string"
        )
      );

    default:
      return false;
  }
}

function buildQuery(params) {
  if (params instanceof URLSearchParams) {
    return params.toString();
  }

  if (
    !params ||
    typeof params !== "object" ||
    Array.isArray(params)
  ) {
    throw new Error("Invalid parameters.");
  }

  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (
      typeof value !== "string" &&
      typeof value !== "number"
    ) {
      throw new Error("Invalid parameter value.");
    }

    query.append(key, String(value));
  }

  return query.toString();
}

export function createHttpService(
  fetchImpl = (...args) => globalThis.fetch(...args)
) {
  async function request(path, kind, params = {}) {
    let query;

    try {
      query = buildQuery(params);
    } catch {
      return failure(
        "INVALID_REQUEST",
        "Invalid query parameters."
      );
    }

    const url =
      API_BASE_URL + path + (query ? `?${query}` : "");

    try {
      const response = await fetchImpl(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      });

      if (response.status === 400) {
        return failure(
          "INVALID_REQUEST",
          "Invalid request."
        );
      }

      if (response.status === 404) {
        return failure(
          "NOT_FOUND",
          "Provider record not found."
        );
      }

      if (response.status === 429) {
        return failure(
          "RATE_LIMITED",
          "Too many requests. Please try again later."
        );
      }

      if (!response.ok) {
        return unavailable();
      }

      const body = await response.json();

      if (!validResponse(body, kind)) {
        return unavailable();
      }

      return body;

    } catch {
      return unavailable();
    }
  }

  function detail(path, id, params = {}) {
    if (
      typeof id !== "string" ||
      !UUID_PATTERN.test(id)
    ) {
      return Promise.resolve(
        failure(
          "INVALID_REQUEST",
          "Invalid provider identifier."
        )
      );
    }

    return request(
      `${path}/${encodeURIComponent(id)}`,
      "detail",
      params
    );
  }

  return {
    getHospitals: (params = {}) =>
      request("/hospitals", "list", params),

    getHospitalById: (id, params = {}) =>
      detail("/hospitals", id, params),

    getAmbulances: (params = {}) =>
      request("/ambulances", "list", params),

    getAmbulanceById: (id, params = {}) =>
      detail("/ambulances", id, params),

    getHotlines: (params = {}) =>
      request("/hotlines", "hotlines", params),

    getLocations: (params = {}) =>
      request("/locations", "locations", params),
  };
}

const service = createHttpService();

export const {
  getHospitals,
  getHospitalById,
  getAmbulances,
  getAmbulanceById,
  getHotlines,
  getLocations,
} = service;
