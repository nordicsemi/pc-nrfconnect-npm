/*
 * Copyright (c) 2026 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-4-Clause
 */

import { PMIC_1212_BUCKS, setupMocksBase } from '../tests/helpers';

describe('PMIC 1212 - Static getters', () => {
    const { pmic } = setupMocksBase();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Number of Bucks', () => expect(pmic.buckModule.length).toBe(1));

    test.each(PMIC_1212_BUCKS)('Buck Voltage Range index: %p', index =>
        expect(pmic.buckModule[index].ranges.voltage).toStrictEqual({
            decimals: 2,
            max: 3.3,
            min: 1,
            step: 0.05,
        }),
    );

    test.each(PMIC_1212_BUCKS)('Buck RetVOut Range index: %p', index =>
        expect(pmic.buckModule[index].ranges.alternateVOut).toStrictEqual({
            decimals: 2,
            max: 3.3,
            min: 1,
            step: 0.05,
        }),
    );
});

export {};
