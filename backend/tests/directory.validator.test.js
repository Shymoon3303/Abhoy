import { describe, it, expect } from 'vitest';

import {
    directoryListQuerySchema,
    directoryIdSchema,
    directoryDetailQuerySchema
} from '../src/validators/directory.validator.js';

describe('Abhoy Directory Parameter Validation', () => {

    it('TC-B30: applies default query parameters', () => {
        expect(directoryListQuerySchema.parse({}))
            .toEqual({
                page: 1,
                limit: 20,
                sort: 'name_asc'
            });
    });

    it('TC-B31: accepts bilingual text and trims filters', () => {
        const result = directoryListQuerySchema.parse({
            q: '  হাসপাতাল  ',
            district: ' Dhaka ',
            area: ' Mirpur '
        });

        expect(result.q).toBe('হাসপাতাল');
        expect(result.district).toBe('Dhaka');
        expect(result.area).toBe('Mirpur');
    });

    it('TC-B32: accepts valid pagination and sorting', () => {
        const result = directoryListQuerySchema.parse({
            page: '10000',
            limit: '100',
            sort: 'name_desc'
        });

        expect(result.page).toBe(10000);
        expect(result.limit).toBe(100);
        expect(result.sort).toBe('name_desc');
    });

    it('TC-B33: rejects unsupported parameters', () => {
        for (const key of ['mode', 'role', 'schema', 'table']) {
            expect(
                directoryListQuerySchema.safeParse({
                    [key]: 'test'
                }).success
            ).toBe(false);
        }
    });

    it('TC-B34: rejects duplicate query parameters', () => {
        for (const key of [
            'q', 'district', 'area',
            'page', 'limit', 'sort'
        ]) {
            expect(
                directoryListQuerySchema.safeParse({
                    [key]: ['1', '2']
                }).success
            ).toBe(false);
        }
    });

    it('TC-B35: rejects empty text filters', () => {
        for (const key of ['q', 'district', 'area']) {
            for (const value of ['', '   ']) {
                expect(
                    directoryListQuerySchema.safeParse({
                        [key]: value
                    }).success
                ).toBe(false);
            }
        }
    });

    it('TC-B36: rejects excessively long filters', () => {
        for (const key of ['q', 'district', 'area']) {
            expect(
                directoryListQuerySchema.safeParse({
                    [key]: 'a'.repeat(101)
                }).success
            ).toBe(false);
        }
    });

    it('TC-B37: rejects invalid page values', () => {
        const invalidPages = [
            '0', '-1', '1.5', '10001',
            'abc', '1e2', '', ' 2 '
        ];

        for (const page of invalidPages) {
            expect(
                directoryListQuerySchema.safeParse({ page })
                    .success
            ).toBe(false);
        }
    });

    it('TC-B38: rejects invalid limit values', () => {
        const invalidLimits = [
            '0', '-1', '2.5', '101',
            'abc', '1e2', ''
        ];

        for (const limit of invalidLimits) {
            expect(
                directoryListQuerySchema.safeParse({ limit })
                    .success
            ).toBe(false);
        }
    });

    it('TC-B39: rejects unsupported sort instructions', () => {
        for (const sort of [
            'random',
            'name_asc; DROP TABLE users',
            '',
            'DESC'
        ]) {
            expect(
                directoryListQuerySchema.safeParse({ sort })
                    .success
            ).toBe(false);
        }
    });

    it('TC-B40: validates directory UUID identifiers', () => {
        expect(
            directoryIdSchema.safeParse(
                '00000000-0000-4000-8000-000000000001'
            ).success
        ).toBe(true);

        for (const id of [
            '123',
            'invalid-id',
            '',
            '../../users'
        ]) {
            expect(
                directoryIdSchema.safeParse(id).success
            ).toBe(false);
        }
    });

    it('TC-B41: rejects query parameters on detail endpoints', () => {
        expect(
            directoryDetailQuerySchema.safeParse({}).success
        ).toBe(true);

        expect(
            directoryDetailQuerySchema.safeParse({
                page: '1'
            }).success
        ).toBe(false);
    });

});
