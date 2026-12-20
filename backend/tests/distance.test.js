import { describe, it, expect } from 'vitest';

import {
    calculateStraightLineDistance
} from '../src/utils/distance.js';

describe('Abhoy Geographic Distance Engine', () => {

    it('TC-B82: returns zero for identical coordinates', () => {
        const point = {
            latitude: 23.78,
            longitude: 90.43
        };

        expect(
            calculateStraightLineDistance(point, point)
        ).toBe(0);
    });

    it('TC-B83: calculates known equatorial distance', () => {
        const result = calculateStraightLineDistance(
            { latitude: 0, longitude: 0 },
            { latitude: 0, longitude: 1 }
        );

        expect(result).toBeGreaterThan(111000);
        expect(result).toBeLessThan(112000);
    });

    it('TC-B84: produces symmetric distance', () => {
        const a = {
            latitude: 23.78,
            longitude: 90.43
        };

        const b = {
            latitude: 23.81,
            longitude: 90.365
        };

        expect(
            calculateStraightLineDistance(a, b)
        ).toBeCloseTo(
            calculateStraightLineDistance(b, a),
            6
        );
    });

    it('TC-B85: rejects invalid latitude', () => {
        expect(() => calculateStraightLineDistance(
            { latitude: 91, longitude: 90 },
            { latitude: 23, longitude: 90 }
        )).toThrow();
    });

    it('TC-B86: rejects invalid longitude', () => {
        expect(() => calculateStraightLineDistance(
            { latitude: 23, longitude: 181 },
            { latitude: 23, longitude: 90 }
        )).toThrow();
    });

    it('TC-B87: rejects missing or nonnumeric coordinates', () => {
        expect(() => calculateStraightLineDistance(
            { latitude: null, longitude: 90 },
            { latitude: 23, longitude: 90 }
        )).toThrow();

        expect(() => calculateStraightLineDistance(
            { latitude: '23', longitude: 90 },
            { latitude: 23, longitude: 90 }
        )).toThrow();
    });

    it('TC-B88: calculates finite antipodal distance', () => {
        const distance = calculateStraightLineDistance(
            { latitude: 0, longitude: 0 },
            { latitude: 0, longitude: 180 }
        );

        expect(Number.isFinite(distance)).toBe(true);
        expect(distance).toBeGreaterThan(20000000);
        expect(distance).toBeLessThan(20100000);
    });

});
