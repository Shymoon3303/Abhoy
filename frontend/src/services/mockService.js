/**
 * ABHOY — Mock Directory Service
 *
 * API Contract: v0.1
 * Purpose: Contract-compatible frontend development.
 *
 * This service does not communicate with a live backend.
 */

import { mockHospitals } from "../data/mock/hospitals.js";
import { mockAmbulances } from "../data/mock/ambulances.js";
import { mockHotlines } from "../data/mock/hotlines.js";
import { mockLocations } from "../data/mock/locations.js";

const DATA_MODE = "demo";

const ALLOWED_PARAMS = new Set([
  "q",
  "district",
  "area",
  "page",
  "limit",
  "sort",
]);

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Standard response envelopes

function successResponse(data, extraMeta = {}) {
  return {
    success: true,
    data: structuredClone(data),
    meta: {
      data_mode: DATA_MODE,
      ...extraMeta,
    },
  };
}

function errorResponse(code, message) {
  return {
    success: false,
    error: {
      code,
      message,
    },
  };
}

// Query parameter validation

function normalizeParams(params) {
  const result = Object.create(null);

  let entries;

  if (params instanceof URLSearchParams) {
    entries = params.entries();
  } else if (
    params !== null &&
    typeof params === "object" &&
    (Object.getPrototypeOf(params) === Object.prototype ||
      Object.getPrototypeOf(params) === null)
  ) {
    entries = Object.entries(params);
  } else {
    throw new Error("Invalid query parameters.");
  }

  for (const [key, value] of entries) {
    if (!ALLOWED_PARAMS.has(key)) {
      throw new Error(`Unsupported parameter: ${key}`);
    }

    if (Object.hasOwn(result, key)) {
      throw new Error(`Duplicate parameter: ${key}`);
    }

    if (
      typeof value !== "string" &&
      !(typeof value === "number" &&
        (key === "page" || key === "limit"))
    ) {
      throw new Error(`Invalid value for ${key}.`);
    }

    const normalized = String(value).trim();

    if (!normalized) {
      throw new Error(`${key} must not be empty.`);
    }

    result[key] = normalized;
  }

  return result;
}

function parsePositiveInteger(value, fallback, max, field) {
  if (value === undefined) {
    return fallback;
  }

  if (!/^\d+$/.test(value)) {
    throw new Error(`${field} must be a positive integer.`);
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number < 1 ||
    number > max
  ) {
    throw new Error(`${field} is out of range.`);
  }

  return number;
}

function validateQuery(params) {
  const query = normalizeParams(params);

  for (const field of ["q", "district", "area"]) {
    if (
      query[field] !== undefined &&
      [...query[field]].length > 100
    ) {
      throw new Error(`${field} exceeds 100 characters.`);
    }
  }

  const page = parsePositiveInteger(
    query.page,
    1,
    10000,
    "page"
  );

  const limit = parsePositiveInteger(
    query.limit,
    20,
    100,
    "limit"
  );

  const sort = query.sort ?? "name_asc";

  if (!["name_asc", "name_desc"].includes(sort)) {
    throw new Error("Invalid sort parameter.");
  }

  return {
    q: query.q ?? "",
    district: query.district ?? "",
    area: query.area ?? "",
    page,
    limit,
    sort,
  };
}

// Search normalization

function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

// Shared directory list processing

function getDirectoryList(records, params = {}) {
  let query;

  try {
    query = validateQuery(params);
  } catch (error) {
    return errorResponse(
      "INVALID_REQUEST",
      error.message
    );
  }

  const searchTerm = normalizeText(query.q);
  const district = normalizeText(query.district);
  const area = normalizeText(query.area);

  // Literal substring search across bilingual names.
  // District and area use exact matching.

  const filtered = records.filter((record) => {
    const matchesSearch =
      !searchTerm ||
      normalizeText(record.name_en).includes(searchTerm) ||
      normalizeText(record.name_bn).includes(searchTerm);

    const matchesDistrict =
      !district ||
      normalizeText(record.district) === district;

    const matchesArea =
      !area ||
      normalizeText(record.area) === area;

    return (
      matchesSearch &&
      matchesDistrict &&
      matchesArea
    );
  });

  // Sort by English name.
  // UUID ascending provides a stable tie-breaker.

  filtered.sort((a, b) => {
    const nameComparison = a.name_en.localeCompare(
      b.name_en,
      "en"
    );

    if (nameComparison !== 0) {
      return query.sort === "name_desc"
        ? -nameComparison
        : nameComparison;
    }

    return a.id.localeCompare(b.id, "en");
  });

  // Pagination

  const total = filtered.length;
  const totalPages = Math.ceil(total / query.limit);

  const start = (query.page - 1) * query.limit;
  const end = start + query.limit;

  return successResponse(
    filtered.slice(start, end),
    {
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        total_pages: totalPages,
      },
    }
  );
}

// Shared provider detail processing

function getDirectoryDetails(records, id) {
  if (
    typeof id !== "string" ||
    !UUID_PATTERN.test(id)
  ) {
    return errorResponse(
      "INVALID_REQUEST",
      "Invalid provider identifier."
    );
  }

  const record = records.find(
    (item) => item.id.toLowerCase() === id.toLowerCase()
  );

  if (!record) {
    return errorResponse(
      "NOT_FOUND",
      "Provider record not found."
    );
  }

  return successResponse(record);
}

// Endpoints without query parameter support

function hasNoQueryParams(params) {
  if (params instanceof URLSearchParams) {
    return [...params.keys()].length === 0;
  }

  return (
    params !== null &&
    typeof params === "object" &&
    (Object.getPrototypeOf(params) === Object.prototype ||
      Object.getPrototypeOf(params) === null) &&
    Object.keys(params).length === 0
  );
}

function withoutQueryParams(params, getResponse) {
  if (!hasNoQueryParams(params)) {
    return errorResponse(
      "INVALID_REQUEST",
      "Query parameters are not supported."
    );
  }

  return getResponse();
}

// Hospital service

export async function getHospitals(params = {}) {
  return getDirectoryList(mockHospitals, params);
}

export async function getHospitalById(id, params = {}) {
  return withoutQueryParams(params, () =>
    getDirectoryDetails(mockHospitals, id)
  );
}

// Ambulance service

export async function getAmbulances(params = {}) {
  return getDirectoryList(mockAmbulances, params);
}

export async function getAmbulanceById(id, params = {}) {
  return withoutQueryParams(params, () =>
    getDirectoryDetails(mockAmbulances, id)
  );
}

// Hotline service

export async function getHotlines(params = {}) {
  return withoutQueryParams(params, () =>
    successResponse(mockHotlines)
  );
}

// Location service

export async function getLocations(params = {}) {
  return withoutQueryParams(params, () =>
    successResponse(mockLocations)
  );
}